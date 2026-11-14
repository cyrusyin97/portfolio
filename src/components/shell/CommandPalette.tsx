import { useEffect, useMemo, useRef, useState } from 'react';

import { FOLD_UI, LINKS, PALETTE_UI, SECTIONS, SWITCH_TO } from '../../content/profile';
import { PROJECTS } from '../../content/projects';
import { LOCALES, useI18n } from '../../i18n';
import { revealTarget, setAllFolds } from '../../lib/fold';
import './palette.css';

interface Props {
  open: boolean;
  onClose: () => void;
  inspect: boolean;
  onToggleInspect: () => void;
}

interface Command {
  id: string;
  group: string;
  label: string;
  hint?: string;
  run: () => void;
}

function goTo(id: string) {
  revealTarget(id);
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** ⌘K: jump to a section or project, open a link, or flip a setting from the keyboard. */
export function CommandPalette({ open, onClose, inspect, onToggleInspect }: Props) {
  const { l, locale, setLocale } = useI18n();
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const restoreFocus = useRef<Element | null>(null);

  const commands = useMemo<Command[]>(() => {
    const nav = l(PALETTE_UI.goTo);
    const proj = l(PALETTE_UI.projects);
    const act = l(PALETTE_UI.actions);
    return [
      ...SECTIONS.map((section) => ({
        id: `go-${section.id}`,
        group: nav,
        label: l(section.label),
        hint: `§${section.index}`,
        run: () => goTo(section.id),
      })),
      ...PROJECTS.flatMap((project) => [
        { id: `p-${project.id}`, group: proj, label: project.name, hint: `P/${project.index}`, run: () => goTo(`project-${project.id}`) },
        {
          id: `gh-${project.id}`,
          group: proj,
          label: `${project.name} · GitHub`,
          hint: '↗',
          run: () => window.open(project.github, '_blank', 'noopener'),
        },
      ]),
      ...(LINKS.cv
        ? [{ id: 'cv', group: act, label: l(PALETTE_UI.cv), hint: '↓', run: () => window.open(LINKS.cv ?? '', '_blank', 'noopener') }]
        : []),
      {
        id: 'email',
        group: act,
        label: l(PALETTE_UI.email),
        hint: LINKS.email,
        run: () => void navigator.clipboard?.writeText(LINKS.email),
      },
      { id: 'github', group: act, label: 'GitHub · cyrusyin97', hint: '↗', run: () => window.open(LINKS.github, '_blank', 'noopener') },
      { id: 'fold-all', group: act, label: l(FOLD_UI.collapseAll), hint: '−', run: () => setAllFolds(false) },
      { id: 'unfold-all', group: act, label: l(FOLD_UI.expandAll), hint: '+', run: () => setAllFolds(true) },
      ...LOCALES.filter((entry) => entry.id !== locale).map((entry) => ({
        id: `lang-${entry.id}`,
        group: act,
        label: SWITCH_TO[entry.id],
        hint: entry.short,
        run: () => setLocale(entry.id),
      })),
      {
        id: 'inspect',
        group: act,
        label: l(inspect ? PALETTE_UI.hideBounds : PALETTE_UI.showBounds),
        hint: 'I',
        run: onToggleInspect,
      },
    ];
  }, [l, locale, setLocale, inspect, onToggleInspect]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return commands;
    return commands.filter((command) => `${command.label} ${command.group} ${command.hint ?? ''}`.toLowerCase().includes(needle));
  }, [commands, query]);

  useEffect(() => {
    if (!open) return;
    restoreFocus.current = document.activeElement;
    setQuery('');
    setCursor(0);
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    document.body.style.overflow = 'hidden';
    return () => {
      cancelAnimationFrame(id);
      document.body.style.overflow = '';
      if (restoreFocus.current instanceof HTMLElement) restoreFocus.current.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  if (!open) return null;

  const execute = (command: Command | undefined) => {
    if (!command) return;
    onClose();
    // Let the dialog unmount and body scrolling resume before acting.
    requestAnimationFrame(() => command.run());
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setCursor((index) => (results.length ? (index + 1) % results.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setCursor((index) => (results.length ? (index - 1 + results.length) % results.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      execute(results[cursor]);
    } else if (event.key === 'Tab') {
      event.preventDefault(); // the input is the only focusable element; keep focus inside the dialog
    }
  };

  let lastGroup = '';

  return (
    <div className="palette" onMouseDown={onClose}>
      <div
        className="palette__dialog crop"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="palette__input-row">
          <span className="palette__prompt" aria-hidden="true">
            ›
          </span>
          <input
            ref={inputRef}
            className="palette__input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={l(PALETTE_UI.placeholder)}
            aria-label="Search commands"
            aria-controls="palette-list"
            aria-activedescendant={results[cursor] ? `cmd-${results[cursor]!.id}` : undefined}
            role="combobox"
            aria-expanded="true"
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="palette__esc">esc</kbd>
        </div>
        <ul className="palette__list" id="palette-list" role="listbox" ref={listRef}>
          {results.length === 0 ? <li className="palette__empty">{l(PALETTE_UI.empty)}</li> : null}
          {results.map((command, index) => {
            const header = command.group !== lastGroup ? command.group : null;
            lastGroup = command.group;
            return (
              <li key={command.id} role="presentation">
                {header ? <div className="palette__group">{header}</div> : null}
                <div
                  id={`cmd-${command.id}`}
                  role="option"
                  aria-selected={index === cursor}
                  className="palette__item"
                  onMouseEnter={() => setCursor(index)}
                  onClick={() => execute(command)}
                >
                  <span>{command.label}</span>
                  {command.hint ? <span className="palette__hint">{command.hint}</span> : null}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="palette__foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> {l(PALETTE_UI.navigate)}
          </span>
          <span>
            <kbd>↵</kbd> {l(PALETTE_UI.run)}
          </span>
        </div>
      </div>
    </div>
  );
}
