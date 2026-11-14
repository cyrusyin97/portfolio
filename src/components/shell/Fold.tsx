import type { ReactNode } from 'react';

import { FOLD_UI } from '../../content/profile';
import { useI18n } from '../../i18n';

/** The id a toggle points at with `aria-controls`. */
export function foldBodyId(id: string): string {
  return `${id}-body`;
}

interface FoldProps {
  id: string;
  open: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * The collapsible body of a section or project chapter. Closed content stays mounted but is
 * removed from layout, so reopening is instant and scroll targets are always accurate.
 */
export function Fold({ id, open, children, className = '' }: FoldProps) {
  return (
    <div id={foldBodyId(id)} data-fold={id} className={`fold ${className}`} hidden={!open}>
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
