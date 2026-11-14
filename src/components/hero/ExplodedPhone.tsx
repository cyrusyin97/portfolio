import { useEffect, useRef, useState } from 'react';

import { HERO } from '../../content/profile';
import { useI18n } from '../../i18n';
import { useInView, usePrefersReducedMotion } from '../../lib/hooks';

type Kind = 'video' | 'live' | 'carousel' | 'image';

interface FeedCard {
  id: number;
  kind: Kind;
  h: number;
  hue: number;
}

/* Two masonry columns; the same geometry is drawn as pixels on layer 01 and as wireframe on layer 02. */
const COLUMNS: readonly (readonly FeedCard[])[] = [
  [
    { id: 0, kind: 'video', h: 118, hue: 78 },
    { id: 1, kind: 'image', h: 74, hue: 210 },
    { id: 2, kind: 'carousel', h: 104, hue: 265 },
  ],
  [
    { id: 3, kind: 'image', h: 66, hue: 28 },
    { id: 4, kind: 'live', h: 126, hue: 350 },
    { id: 5, kind: 'video', h: 104, hue: 160 },
  ],
];
const PLAY_ORDER = [0, 4, 2, 5] as const;

function Feed({ active, wire }: { active: number; wire?: boolean }) {
  return (
    <div className={`xp-feed${wire ? ' xp-feed--wire' : ''}`}>
      {COLUMNS.map((column, index) => (
        <div className="xp-feed__col" key={index}>
          {column.map((card) => (
            <div
              key={card.id}
              className={`xp-card xp-card--${card.kind}${card.id === active ? ' is-active' : ''}`}
              style={{ height: card.h, ['--hue' as string]: card.hue }}
            >
              {!wire && card.kind !== 'image' ? <span className="xp-card__badge">{card.kind === 'live' ? 'LIVE' : card.kind === 'video' ? '▶' : '◦◦◦'}</span> : null}
              {!wire && card.id === active ? <span className="xp-card__bar" key={active} /> : null}
              {wire && card.id === active ? <span className="xp-card__pick">play()</span> : null}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Label({ index }: { index: number }) {
  const { l } = useI18n();
  const layer = HERO.layers[index]!;
  return (
    <div className="xp__label">
      <span className="xp__label-tag">{layer.tag}</span>
      <span className="xp__label-name">{l(layer.name)}</span>
      <span className="xp__label-tech">{layer.tech}</span>
    </div>
  );
}

/**
 * The hero centrepiece: a phone pulled apart into the four layers a feed card passes through
 * before it plays. Built from plain DOM in a preserve-3d scene; no WebGL, no images.
 */
export function ExplodedPhone() {
  const { l } = useI18n();
  const reduced = usePrefersReducedMotion();
  const [stageRef, inView] = useInView<HTMLDivElement>();
  const sceneRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = window.setTimeout(() => setOpen(true), reduced ? 0 : 500);
    return () => window.clearTimeout(id);
  }, [reduced]);

  useEffect(() => {
    if (!inView || reduced) return;
    const id = window.setInterval(() => setStep((value) => (value + 1) % PLAY_ORDER.length), 2400);
    return () => window.clearInterval(id);
  }, [inView, reduced]);

  useEffect(() => {
    const stage = stageRef.current;
    const scene = sceneRef.current;
    if (!stage || !scene || reduced) return;
    let raf = 0;
    let nx = 0;
    let ny = 0;
    const paint = () => {
      raf = 0;
      scene.style.setProperty('--rx', `${58 - ny * 5}deg`);
      scene.style.setProperty('--rz', `${-38 + nx * 9}deg`);
    };
    const onMove = (event: PointerEvent) => {
      nx = event.clientX / window.innerWidth - 0.5;
      ny = event.clientY / window.innerHeight - 0.5;
      raf ||= requestAnimationFrame(paint);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [reduced, stageRef]);

  const active = PLAY_ORDER[step]!;

  return (
    <div className={`xp${open ? ' is-open' : ''}`} ref={stageRef} data-c="ExplodedPhone" aria-hidden="true">
      <div className="xp__scene" ref={sceneRef}>
        <div className="xp__layer xp__layer--native" style={{ ['--z' as string]: 0 }}>
          <div className="xp-native">
            {['PLAYER · 1', 'DECODER', 'SURFACE', 'AUDIO FOCUS'].map((name, index) => (
              <span key={name} className={index === 0 ? 'is-busy' : ''}>
                {name}
              </span>
            ))}
          </div>
          <Label index={3} />
        </div>

        <div className="xp__layer xp__layer--runtime" style={{ ['--z' as string]: 1 }}>
          <div className="xp-code">
            <i style={{ width: '64%' }} />
            <i style={{ width: '82%' }} className="is-hot" />
            <i style={{ width: '46%' }} />
            <i style={{ width: '70%' }} />
            <i style={{ width: '38%' }} className="is-hot" />
            <i style={{ width: '58%' }} />
            <b>onViewableItemsChanged</b>
            <i style={{ width: '76%' }} />
            <i style={{ width: '52%' }} />
          </div>
          <Label index={2} />
        </div>

        <div className="xp__layer xp__layer--orch" style={{ ['--z' as string]: 2 }}>
          <div className="xp-window" />
          <Feed active={active} wire />
          <Label index={1} />
        </div>

        <div className="xp__layer xp__layer--ui" style={{ ['--z' as string]: 3 }}>
          <div className="xp-status">
            <span>9:41</span>
            <span className="xp-status__island" />
            <span>5G ▮</span>
          </div>
          <div className="xp-search" />
          <Feed active={active} />
          <Label index={0} />
        </div>
      </div>
      <p className="xp__caption mono">{l(HERO.explodedCaption)}</p>
    </div>
  );

}
