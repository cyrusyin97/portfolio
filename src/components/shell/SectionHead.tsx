import type { ReactNode } from 'react';

import { useReveal } from '../../lib/hooks';
import { FoldToggle } from './Fold';

interface Props {
  index: string;
  title: ReactNode;
  note?: ReactNode;
  /** When given, the title becomes a button that collapses the section body. */
  fold?: { id: string; open: boolean; onToggle: () => void };
}

/** The numbered, ruled heading that opens every section, like a clause in a spec. */
export function SectionHead({ index, title, note, fold }: Props) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <header className={`shead${fold && !fold.open ? ' is-closed' : ''}`} data-reveal ref={ref} data-c="SectionHead">
      <span className="shead__idx">§{index}</span>
      <h2 className="shead__title">{fold ? <FoldToggle {...fold}>{title}</FoldToggle> : title}</h2>
      {note ? <p className="shead__note mono">{note}</p> : <span />}
      <div className="shead__rule" aria-hidden="true" />
    </header>
  );
}
