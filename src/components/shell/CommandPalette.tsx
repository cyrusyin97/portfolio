import { Fragment, useEffect, useId, useMemo, useRef, useState } from 'react';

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
  const target = document.getElementById(id);
  target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

/** ⌘K: jump to a section or project, open a link, or flip a setting from the keyboard. */
export function CommandPalette({ open, onClose, inspect, onToggleInspect }: Props) {
  const { l, locale, setLocale } = useI18n();
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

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

  // Sync the native modal <dialog> with React's open state.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setQuery('');
      setCursor(0);
      if (!dialog.open) dialog.showModal();
      const id = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(id);
    }
    if (dialog.open) dialog.close();
  }, [open]);

  // Fallback light-dismiss for browsers without native <dialog closedby="any"> (e.g. Safari).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const outside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };
    let pressedOutside = false;
    const onDown = (event: PointerEvent) => {
      pressedOutside = outside(event);
    };
    const onUp = (event: PointerEvent) => {
      if (pressedOutside && outside(event) && dialog.open) dialog.close();
      pressedOutside = false;
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [cursor, open]);

  const close = () => {
    if (dialogRef.current?.open) dialogRef.current.close();
    else onClose();
  };

  const execute = (command: Command | undefined) => {
    if (!command) return;
    close();
    // Let the modal finish closing before scrolling or opening a new tab.
    requestAnimationFrame(() => command.run());
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setCursor((index) => (results.length ? (index + 1) % results.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setCursor((index) => (results.length ? (index - 1 + results.length) % results.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      // Do not execute while confirming an IME candidate (including Safari's keyCode 229 fallback).
      if (event.nativeEvent.isComposing || event.keyCode === 229) return;
      execute(results[cursor]);
    }
  };

  let lastGroup = '';

  return (
    <dialog
      ref={dialogRef}
      className="palette__dialog crop"
      aria-label={l(PALETTE_UI.title)}
      onClose={onClose}
      onKeyDown={onKeyDown}
      {...({ closedby: 'any' } as Record<string, string>)}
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
          aria-label={l(PALETTE_UI.searchLabel)}
          aria-controls={listId}
          aria-activedescendant={results[cursor] ? `cmd-${results[cursor]!.id}` : undefined}
          role="combobox"
          aria-expanded={open}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          enterKeyHint="go"
          spellCheck={false}
          autoFocus
        />
        <kbd className="palette__esc" aria-hidden="true">
          esc
        </kbd>
        <button type="button" className="palette__close" onClick={close} aria-label={l(PALETTE_UI.close)} title={l(PALETTE_UI.close)}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <ul className="palette__list" id={listId} role="listbox" aria-label={l(PALETTE_UI.title)} ref={listRef}>
        {results.length === 0 ? <li className="palette__empty">{l(PALETTE_UI.empty)}</li> : null}
        {results.map((command, index) => {
          const header = command.group !== lastGroup ? command.group : null;
          lastGroup = command.group;
          return (
            <Fragment key={command.id}>
              {header ? (
                <li className="palette__group" role="presentation" aria-hidden="true">
                  {header}
                </li>
              ) : null}
              <li role="presentation">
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
            </Fragment>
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
    </dialog>
  );
}
