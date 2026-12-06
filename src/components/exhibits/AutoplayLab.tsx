import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { EXPERIENCE } from '../../content/profile';
import { useI18n } from '../../i18n';
import { pickActive, visibleRatio, type CardBox } from '../../lib/autoplay';
import { useInView, usePrefersReducedMotion } from '../../lib/hooks';
import './autoplay.css';

type Kind = 'video' | 'live' | 'carousel' | 'image';

interface Card {
  id: string;
  kind: Kind;
  /** Height in waterfall layout; grid layout uses a uniform height. */
  h: number;
  hue: number;
}

const CARDS: readonly Card[] = [
  { id: 'video-1', kind: 'video', h: 190, hue: 78 },
  { id: 'image-1', kind: 'image', h: 120, hue: 205 },
  { id: 'image-2', kind: 'image', h: 132, hue: 25 },
  { id: 'live-1', kind: 'live', h: 204, hue: 350 },
  { id: 'carousel-1', kind: 'carousel', h: 168, hue: 262 },
  { id: 'image-3', kind: 'image', h: 118, hue: 165 },
  { id: 'image-4', kind: 'image', h: 126, hue: 300 },
  { id: 'video-2', kind: 'video', h: 196, hue: 48 },
  { id: 'video-3', kind: 'video', h: 178, hue: 190 },
  { id: 'image-5', kind: 'image', h: 112, hue: 8 },
  { id: 'image-6', kind: 'image', h: 130, hue: 230 },
  { id: 'carousel-2', kind: 'carousel', h: 172, hue: 130 },
  { id: 'live-2', kind: 'live', h: 198, hue: 330 },
  { id: 'image-7', kind: 'image', h: 122, hue: 60 },
];
const GRID_H = 150;

interface LogEntry {
  key: number;
  text: string;
  kind: 'play' | 'stop';
}

/**
 * A working miniature of feed autoplay orchestration. The DOM is only measured;
 * the decision itself is the pure `pickActive` function in lib/autoplay.ts.
 */
export function AutoplayLab() {
  const { l } = useI18n();
  const copy = EXPERIENCE.lab;
  const reduced = usePrefersReducedMotion();
  const [rootRef, inView] = useInView<HTMLDivElement>();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef(new Map<string, HTMLElement>());
  const activeRef = useRef<string | null>(null);
  const logKey = useRef(0);
  const thresholdId = useId();
  const autoId = useId();

  const [waterfall, setWaterfall] = useState(true);
  const [threshold, setThreshold] = useState(0.6);
  const [auto, setAuto] = useState(true);
  const [active, setActive] = useState<string | null>(null);
  const [ratio, setRatio] = useState(0);
  const [log, setLog] = useState<LogEntry[]>([]);

  const evaluate = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const viewport = { top: scroller.scrollTop, height: scroller.clientHeight };
    const boxes: CardBox[] = CARDS.map((card) => {
      const node = cardRefs.current.get(card.id);
      return { id: card.id, top: node?.offsetTop ?? 0, height: node?.offsetHeight ?? 0, playable: card.kind !== 'image' };
    });
    const next = pickActive(boxes, viewport, { threshold, current: activeRef.current });
    const box = boxes.find((entry) => entry.id === next);
    setRatio(box ? visibleRatio(box, viewport) : 0);

    if (next !== activeRef.current) {
      const previous = activeRef.current;
      activeRef.current = next;
      setActive(next);
      setLog((entries) => {
        const added: LogEntry[] = [];
        if (previous) added.push({ key: (logKey.current += 1), text: `stop  ${previous}`, kind: 'stop' });
        if (next) added.push({ key: (logKey.current += 1), text: `play  ${next}`, kind: 'play' });
        return [...added.reverse(), ...entries].slice(0, 5);
      });
    }
  }, [threshold]);

  // Re-evaluate on scroll (once per frame) and whenever the policy or layout changes.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    let raf = 0;
    const onScroll = () => {
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        evaluate();
      });
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    const settle = window.setTimeout(evaluate, 460); // after the layout transition
    evaluate();
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      window.clearTimeout(settle);
      cancelAnimationFrame(raf);
    };
  }, [evaluate, waterfall]);

  // Gentle self-scroll so the exhibit is alive before anyone touches it.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !auto || !inView || reduced) return;
    let raf = 0;
    let direction = 1;
    let paused = false;
    let position = scroller.scrollTop;
    const pause = () => {
      paused = true;
    };
    const resume = () => {
      paused = false;
      position = scroller.scrollTop;
    };
    const tick = () => {
      if (!paused) {
        const max = scroller.scrollHeight - scroller.clientHeight;
        position += direction * 0.55;
        if (position >= max) direction = -1;
        if (position <= 0) direction = 1;
        scroller.scrollTop = position;
      }
      raf = requestAnimationFrame(tick);
    };
    scroller.addEventListener('pointerenter', pause);
    scroller.addEventListener('pointerleave', resume);
    scroller.addEventListener('focusin', pause);
    scroller.addEventListener('focusout', resume);
    scroller.addEventListener('touchstart', pause, { passive: true });
    scroller.addEventListener('touchend', resume);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      scroller.removeEventListener('pointerenter', pause);
      scroller.removeEventListener('pointerleave', resume);
      scroller.removeEventListener('focusin', pause);
      scroller.removeEventListener('focusout', resume);
      scroller.removeEventListener('touchstart', pause);
      scroller.removeEventListener('touchend', resume);
    };
  }, [auto, inView, reduced]);

  const columns = [CARDS.filter((_, index) => index % 2 === 0), CARDS.filter((_, index) => index % 2 === 1)];

  return (
    <div className="lab panel crop" ref={rootRef} data-c="AutoplayLab">
      <header className="lab__head">
        <div>
          <p className="mono accent">{l(copy.kicker)}</p>
          <h4>{l(copy.title)}</h4>
        </div>
        <p className="lab__blurb">{l(copy.blurb)}</p>
      </header>

      <div className="lab__body">
        <div className="lab__phone">
          <div className="lab__notch" aria-hidden="true" />
          <div className="lab__screen" ref={scrollerRef} role="region" tabIndex={0} aria-label={l(copy.title)}>
            <div className="lab__feed">
              {columns.map((column, columnIndex) => (
                <div className="lab__col" key={columnIndex}>
                  {column.map((card) => (
                    <article
                      key={card.id}
                      ref={(node) => {
                        if (node) cardRefs.current.set(card.id, node);
                        else cardRefs.current.delete(card.id);
                      }}
                      className={`lab-card lab-card--${card.kind}${active === card.id ? ' is-playing' : ''}`}
                      style={{ height: waterfall ? card.h : GRID_H, ['--hue' as string]: card.hue }}
                    >
                      <div className="lab-card__media">
                        {card.kind === 'carousel' ? (
                          <div className="lab-card__slides">
                            <i />
                            <i />
                            <i />
                          </div>
                        ) : null}
                        {card.kind !== 'image' ? <span className="lab-card__badge">{card.kind === 'live' ? '● LIVE' : card.kind === 'video' ? '▶' : '1/3'}</span> : null}
                        {card.kind !== 'image' ? <span className="lab-card__progress" /> : null}
                      </div>
                      <div className="lab-card__meta">
                        <i />
                        <i />
                      </div>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="lab__window" aria-hidden="true">
            <span>viewport</span>
          </div>
        </div>

        <div className="lab__panel">
          <div className="lab__now">
            <span className="mono">{l(copy.nowPlaying)}</span>
            <strong className={active ? 'is-on' : ''}>{active ?? l(copy.nothing)}</strong>
            <div className="lab__meter" aria-hidden="true">
              <i style={{ transform: `scaleX(${ratio})` }} />
              <b style={{ left: `${threshold * 100}%` }} />
            </div>
            <span className="mono lab__meter-note">
              {Math.round(ratio * 100)}% {l(copy.visible)} · ≥ {Math.round(threshold * 100)}%
            </span>
          </div>

          <div className="lab__controls">
            <div className="lab__control">
              <span className="mono">{l(copy.layout)}</span>
              <div className="lab__seg" role="group" aria-label={l(copy.layout)}>
                <button type="button" className={!waterfall ? 'is-on' : ''} aria-pressed={!waterfall} onClick={() => setWaterfall(false)}>
                  {l(copy.grid)}
                </button>
                <button type="button" className={waterfall ? 'is-on' : ''} aria-pressed={waterfall} onClick={() => setWaterfall(true)}>
                  {l(copy.waterfall)}
                </button>
              </div>
            </div>
            <div className="lab__control">
              <label className="mono" htmlFor={thresholdId}>
                {l(copy.threshold)} · {Math.round(threshold * 100)}%
              </label>
              <input
                id={thresholdId}
                type="range"
                min={30}
                max={100}
                step={5}
                value={Math.round(threshold * 100)}
                aria-valuetext={`${Math.round(threshold * 100)}%`}
                style={{ ['--slider-progress' as string]: `${((Math.round(threshold * 100) - 30) / 70) * 100}%` }}
                onChange={(event) => setThreshold(Number(event.target.value) / 100)}
              />
            </div>
            <div className="lab__control lab__control--row">
              <label className="mono" htmlFor={autoId}>
                {l(copy.autoScroll)}
              </label>
              <input
                id={autoId}
                type="checkbox"
                role="switch"
                className="lab__switch"
                checked={auto}
                onChange={(event) => setAuto(event.target.checked)}
                {...({ switch: '' } as Record<string, string>)}
              />
            </div>
          </div>

          <div className="lab__log">
            <span className="mono">{l(copy.log)}</span>
            <ul aria-live="off">
              {log.map((entry) => (
                <li key={entry.key} className={`is-${entry.kind}`}>
                  {entry.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <p className="lab__disclaimer mono">{l(copy.disclaimer)}</p>
    </div>
  );
}
