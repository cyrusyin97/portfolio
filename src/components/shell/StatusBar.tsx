import { useEffect, useState } from 'react';

import { PALETTE_UI, SECTIONS } from '../../content/profile';
import { LOCALES, useI18n } from '../../i18n';
import { useActiveSection, useFps } from '../../lib/hooks';
import './statusbar.css';

const SECTION_IDS = SECTIONS.map((section) => section.id);

interface Props {
  inspect: boolean;
  onToggleInspect: () => void;
  onOpenPalette: () => void;
}

function useScrollProgress(): number {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return progress;
}

/** The fixed top bar: part navigation, part build-status readout. */
export function StatusBar({ inspect, onToggleInspect, onOpenPalette }: Props) {
  const { l, locale, setLocale } = useI18n();
  const active = useActiveSection(SECTION_IDS);
  const fps = useFps();
  const progress = useScrollProgress();
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <header className="bar" data-c="StatusBar">
      <a className="bar__brand" href="#top" aria-label="Cyrus Yin, back to top">
        <span className="bar__mark" aria-hidden="true">
          CY
        </span>
        <span className="bar__path">
          cyrus.yin<span className="bar__dim">/portfolio</span>
        </span>
      </a>

      <nav className="bar__nav" aria-label="Sections">
        {SECTIONS.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className={`bar__link${active === section.id ? ' is-active' : ''}`}
            aria-current={active === section.id ? 'true' : undefined}
          >
            <span className="bar__link-idx">{section.index}</span>
            {l(section.label)}
          </a>
        ))}
      </nav>

      <div className="bar__tools">
        <span className="bar__fps" title="Measured requestAnimationFrame cadence">
          <span className={`dot${fps >= 50 ? ' dot--live' : ''}`} style={fps < 50 ? { background: 'var(--c-bg)' } : undefined} />
          <span className="bar__fps-num">{fps}</span> fps
        </span>
        <button
          type="button"
          className={`bar__btn${inspect ? ' is-on' : ''}`}
          onClick={onToggleInspect}
          aria-pressed={inspect}
          title="Show layout bounds (I)"
        >
          <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
            <path d="M1 5V1h4M11 1h4v4M15 11v4h-4M5 15H1v-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <rect x="5.5" y="5.5" width="5" height="5" fill="currentColor" />
          </svg>
          <span className="bar__btn-label">Inspect</span>
        </button>
        <div className="bar__lang" role="group" aria-label={l(PALETTE_UI.switchLanguage)}>
          {LOCALES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              lang={entry.tag}
              className={locale === entry.id ? 'is-cur' : ''}
              aria-pressed={locale === entry.id}
              title={entry.name}
              onClick={() => setLocale(entry.id)}
            >
              {entry.short}
            </button>
          ))}
        </div>
        <button type="button" className="bar__btn bar__btn--kbd" onClick={onOpenPalette} title="Command palette" aria-label="Open command palette">
          <kbd>{isMac ? '⌘' : 'Ctrl'}</kbd>
          <kbd>K</kbd>
        </button>
      </div>

      <div className="bar__progress" aria-hidden="true" style={{ transform: `scaleX(${progress})` }} />
    </header>
  );
}
