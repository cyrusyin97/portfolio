import { useEffect, useState } from 'react';

import { BG_SHOTS, PROJECT_UI } from '../../content/projects';
import { useI18n } from '../../i18n';
import { useInView, usePrefersReducedMotion } from '../../lib/hooks';
import './gallery.css';

const BASE = `${import.meta.env.BASE_URL}shots/`;
const DWELL_MS = 5200;

/** Screenshot reel for the Battlegrounds client: cross-fades on a timer, pauses under the pointer. */
export function ShotGallery() {
  const { l } = useI18n();
  const reduced = usePrefersReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const playing = inView && !paused && !reduced;

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setIndex((value) => (value + 1) % BG_SHOTS.length), DWELL_MS);
    return () => window.clearTimeout(id);
  }, [playing, index]);

  const go = (delta: number) => setIndex((value) => (value + delta + BG_SHOTS.length) % BG_SHOTS.length);
  const shot = BG_SHOTS[index]!;

  return (
    <div
      className="gallery"
      ref={ref}
      data-c="ShotGallery"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(1);
        if (event.key === 'ArrowLeft') go(-1);
      }}
    >
      <div className="gallery__stage">
        {BG_SHOTS.map((item, i) => (
          <img
            key={item.file}
            src={BASE + item.file}
            alt={i === index ? l(item.caption) : ''}
            aria-hidden={i !== index}
            width={1680}
            height={945}
            loading="lazy"
            decoding="async"
            className={i === index ? 'is-on' : ''}
          />
        ))}
        <div className="gallery__hud mono">
          <span>
            {String(index + 1).padStart(2, '0')} {l(PROJECT_UI.gallery.of)} {String(BG_SHOTS.length).padStart(2, '0')}
          </span>
          <span>?noart · placeholder art</span>
        </div>
        <button type="button" className="gallery__nav gallery__nav--prev" onClick={() => go(-1)} aria-label="Previous screenshot">
          ←
        </button>
        <button type="button" className="gallery__nav gallery__nav--next" onClick={() => go(1)} aria-label="Next screenshot">
          →
        </button>
      </div>

      <div className="gallery__foot">
        <p className="gallery__caption" key={index} aria-live="polite">
          {l(shot.caption)}
        </p>
        <div className="gallery__thumbs" role="tablist" aria-label={l(PROJECT_UI.gallery.title)}>
          {BG_SHOTS.map((item, i) => (
            <button
              key={item.file}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`${i + 1}`}
              className={i === index ? 'is-on' : ''}
              onClick={() => setIndex(i)}
            >
              <img src={BASE + item.file} alt="" width={96} height={54} loading="lazy" decoding="async" />
              {i === index ? <i key={`${index}-${playing}`} style={{ animationPlayState: playing ? 'running' : 'paused', animationDuration: `${DWELL_MS}ms` }} /> : null}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
