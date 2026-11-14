import { useEffect, useRef, useState } from 'react';

import { PROJECT_UI } from '../../content/projects';
import { useI18n } from '../../i18n';
import { useInView, useWidth } from '../../lib/hooks';
import './liveframe.css';

type Device = 'desktop' | 'mobile';

const DESKTOP = { width: 1440, height: 860 };
const MOBILE = { width: 390, height: 780 };

interface Props {
  url: string;
  title: string;
  /** Replaces the line under the frame, for embeds that are not a production site. */
  note?: string;
}

/**
 * Embeds a live deployment inside a device frame.
 *
 * • The iframe is created only when the frame approaches the viewport.
 * • The desktop view renders at a true 1440 px layout and is scaled to fit, so the embedded
 *   site shows its desktop composition at any container width.
 * • A shield keeps wheel and touch scrolling with the page until the visitor opts in, and
 *   returns as soon as the pointer leaves, so the embed can never trap the scroll.
 */
export function LiveFrame({ url, title, note }: Props) {
  const { l } = useI18n();
  const copy = PROJECT_UI.frame;
  const [rootRef, near] = useInView<HTMLDivElement>({ once: true, rootMargin: '500px 0px' });
  const [stageRef, stageWidth] = useWidth<HTMLDivElement>();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [device, setDevice] = useState<Device>(() => (window.innerWidth < 720 ? 'mobile' : 'desktop'));
  const [interactive, setInteractive] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!interactive) return;
    const release = (event: PointerEvent) => {
      if (!stageRef.current?.contains(event.target as Node)) setInteractive(false);
    };
    document.addEventListener('pointerdown', release);
    return () => document.removeEventListener('pointerdown', release);
  }, [interactive, stageRef]);

  // Desktop fills the stage width; the phone keeps a margin and never exceeds 92% of true size.
  const scale =
    device === 'desktop'
      ? Math.min(1, stageWidth / DESKTOP.width || 1)
      : Math.min(0.92, stageWidth > 0 ? (stageWidth - 32) / MOBILE.width : 0.92);
  const height = device === 'desktop' ? DESKTOP.height * scale : MOBILE.height * scale + 56;
  const host = new URL(url).host;

  const reload = () => {
    setLoaded(false);
    setNonce((value) => value + 1);
  };

  return (
    <div className="live" ref={rootRef} data-c="LiveFrame">
      <div className="live__chrome">
        <span className="live__lights" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="live__url">
          <span className={`dot${loaded ? ' dot--live' : ''}`} />
          <span className="live__host">{host}</span>
        </span>
        <div className="live__tools">
          <div className="live__seg" role="group" aria-label="Viewport">
            {(['desktop', 'mobile'] as const).map((id) => (
              <button
                key={id}
                type="button"
                className={device === id ? 'is-on' : ''}
                aria-pressed={device === id}
                onClick={() => {
                  setDevice(id);
                  setInteractive(false);
                }}
              >
                {l(copy[id])}
              </button>
            ))}
          </div>
          <button type="button" className="live__icon" onClick={reload} title={l(copy.reload)} aria-label={l(copy.reload)}>
            ↻
          </button>
          <a className="live__icon" href={url} target="_blank" rel="noopener" title={l(copy.open)} aria-label={l(copy.open)}>
            ↗
          </a>
        </div>
      </div>

      <div
        className={`live__stage live__stage--${device}${interactive ? ' is-interactive' : ''}`}
        ref={stageRef}
        style={{ height }}
        onPointerLeave={(event) => event.pointerType === 'mouse' && setInteractive(false)}
      >
        <div
          className="live__viewport"
          style={
            device === 'desktop'
              ? { width: DESKTOP.width, height: DESKTOP.height, transform: `scale(${scale})` }
              : { width: MOBILE.width, height: MOBILE.height, transform: `scale(${scale})` }
          }
        >
          {near ? (
            <iframe
              key={`${device}-${nonce}`}
              ref={frameRef}
              src={url}
              title={title}
              loading="lazy"
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              onLoad={() => setLoaded(true)}
            />
          ) : null}
          {!loaded ? (
            <div className="live__loading mono">
              <span className="live__spinner" />
              {l(copy.loading)}
            </div>
          ) : null}
        </div>

        {!interactive ? (
          <button
            type="button"
            className="live__shield"
            onClick={() => {
              setInteractive(true);
              frameRef.current?.focus();
            }}
          >
            <span className="live__shield-pill">
              <span className="dot dot--live" />
              {l(copy.interact)}
            </span>
          </button>
        ) : (
          <span className="live__hint mono">{l(copy.interactHint)}</span>
        )}
      </div>
      <p className="live__note mono">{note ?? l(copy.liveNote)}</p>
    </div>
  );
}
