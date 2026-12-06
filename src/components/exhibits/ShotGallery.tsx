import { useEffect, useState } from 'react';

import { BG_SHOTS, PROJECT_UI } from '../../content/projects';
import { useI18n } from '../../i18n';
import { useInView, usePrefersReducedMotion } from '../../lib/hooks';
import './gallery.css';

const BASE = `${import.meta.env.BASE_URL}shots/`;
const DWELL_MS = 5200;

/** Screenshot reel for the Battlegrounds client: cross-fades on a timer, pauses under pointer/focus or via toggle. */
export function ShotGallery() {
  const { l } = useI18n();
  const reduced = usePrefersReducedMotion();
  const [ref, inView] = useInView<HTMLElement>();
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hoveredOrFocused, setHoveredOrFocused] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const playing = inView && !userPaused && !hoveredOrFocused && !reduced;

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setIndex((value) => (value + 1) % BG_SHOTS.length), DWELL_MS);
    return () => window.clearTimeout(id);
  }, [playing, index]);

  const select = (nextIndex: number) => {
    const normalized = (nextIndex + BG_SHOTS.length) % BG_SHOTS.length;
    setIndex(normalized);
    const nextShot = BG_SHOTS[normalized]!;
    setAnnouncement(
      `${l(PROJECT_UI.gallery.slide)} ${normalized + 1} ${l(PROJECT_UI.gallery.of)} ${BG_SHOTS.length}: ${l(nextShot.caption)}`,
    );
  };

  const go = (delta: number) => select(index + delta);
  const shot = BG_SHOTS[index]!;

  return (
    <section
      className="gallery"
      ref={ref}
      data-c="ShotGallery"
      aria-roledescription="carousel"
      aria-label={l(PROJECT_UI.gallery.title)}
      onPointerEnter={() => setHoveredOrFocused(true)}
      onPointerLeave={() => setHoveredOrFocused(false)}
      onFocus={() => setHoveredOrFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHoveredOrFocused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(1);
        if (event.key === 'ArrowLeft') go(-1);
      }}
    >
      <div className="gallery__stage">
        {BG_SHOTS.map((item, i) => (
          <div
            key={item.file}
            role="group"
            aria-roledescription="slide"
            aria-label={`${l(PROJECT_UI.gallery.slide)} ${i + 1} ${l(PROJECT_UI.gallery.of)} ${BG_SHOTS.length}`}
            aria-hidden={i !== index}
            className={`gallery__slide${i === index ? ' is-on' : ''}`}
          >
            <img
              src={BASE + item.file}
              alt={l(item.caption)}
              width={1680}
              height={945}
              loading="lazy"
              decoding="async"
              fetchPriority={i === 0 ? 'auto' : 'low'}
            />
          </div>
        ))}
        <div className="gallery__hud mono">
          <span>
            {String(index + 1).padStart(2, '0')} {l(PROJECT_UI.gallery.of)} {String(BG_SHOTS.length).padStart(2, '0')}
          </span>
          <div className="gallery__hud-right">
            <span>?noart · placeholder art</span>
            <button
              type="button"
              className="gallery__pause"
              onClick={() => setUserPaused((value) => !value)}
              aria-label={l(userPaused ? PROJECT_UI.gallery.play : PROJECT_UI.gallery.pause)}
              title={l(userPaused ? PROJECT_UI.gallery.play : PROJECT_UI.gallery.pause)}
            >
              <span aria-hidden="true">{userPaused ? '▶' : '❚❚'}</span>
            </button>
          </div>
        </div>
        <button type="button" className="gallery__nav gallery__nav--prev" onClick={() => go(-1)} aria-label={l(PROJECT_UI.gallery.prev)}>
          <span aria-hidden="true">←</span>
        </button>
        <button type="button" className="gallery__nav gallery__nav--next" onClick={() => go(1)} aria-label={l(PROJECT_UI.gallery.next)}>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <div className="gallery__foot">
        <p className="gallery__caption" key={index}>
          {l(shot.caption)}
        </p>
        <nav className="gallery__thumbs" aria-label={l(PROJECT_UI.gallery.chooseSlide)}>
          {BG_SHOTS.map((item, i) => (
            <button
              key={item.file}
              type="button"
              aria-current={i === index ? 'true' : undefined}
              aria-label={`${l(PROJECT_UI.gallery.slide)} ${i + 1} ${l(PROJECT_UI.gallery.of)} ${BG_SHOTS.length}`}
              className={i === index ? 'is-on' : ''}
              onClick={() => select(i)}
            >
              <img src={BASE + item.file} alt="" width={96} height={54} loading="lazy" decoding="async" fetchPriority="low" />
              {i === index ? (
                <i
                  key={`${index}-${playing}`}
                  style={{ animationPlayState: playing ? 'running' : 'paused', animationDuration: `${DWELL_MS}ms` }}
                  aria-hidden="true"
                />
              ) : null}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
