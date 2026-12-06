import { useEffect, useRef, type ReactNode } from 'react';

import { FOLD_UI } from '../../content/profile';
import { useI18n } from '../../i18n';
import { setFold } from '../../lib/fold';

/** The id a toggle points at with `aria-controls`. */
export function foldBodyId(id: string): string {
  return `${id}-body`;
}

const SUPPORTS_UNTIL_FOUND = typeof HTMLElement !== 'undefined' && 'onbeforematch' in HTMLElement.prototype;

interface FoldProps {
  id: string;
  open: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * The collapsible body of a section or project chapter. Uses `hidden="until-found"` where
 * supported so browser Find-in-Page (⌘F) can search inside collapsed sections and auto-expand them.
 */
export function Fold({ id, open, children, className = '' }: FoldProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || !SUPPORTS_UNTIL_FOUND) return;
    const onBeforeMatch = () => setFold(id, true);
    node.addEventListener('beforematch', onBeforeMatch);
    return () => node.removeEventListener('beforematch', onBeforeMatch);
  }, [id]);

  return (
    <div
      ref={ref}
      id={foldBodyId(id)}
      data-fold={id}
      className={`fold ${className}`}
      {...(!open ? { hidden: (SUPPORTS_UNTIL_FOUND ? 'until-found' : true) as unknown as boolean } : {})}
    >
      {children}
    </div>
  );
}

interface ToggleProps {
  id: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  className?: string;
}

/** A heading-sized button: the heading text plus a +/− mark. */
export function FoldToggle({ id, open, onToggle, children, className = '' }: ToggleProps) {
  const { l } = useI18n();
  return (
    <button type="button" className={`fold-toggle ${className}`} aria-expanded={open} aria-controls={foldBodyId(id)} title={l(open ? FOLD_UI.collapse : FOLD_UI.expand)} onClick={onToggle}>
      <span className="fold-toggle__text">{children}</span>
      <span className="fold-mark" aria-hidden="true" />
    </button>
  );
}
