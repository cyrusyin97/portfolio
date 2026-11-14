import { useEffect, useState } from 'react';

import './inspector.css';

interface Box {
  name: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * "Show layout bounds" for this page: while active, every element tagged with `data-c`
 * is outlined, and the one under the pointer gets a measured overlay, as in a mobile inspector.
 */
export function Inspector({ active }: { active: boolean }) {
  const [box, setBox] = useState<Box | null>(null);

  useEffect(() => {
    if (!active) {
      setBox(null);
      return;
    }
    let target: Element | null = null;
    let raf = 0;
    const measure = () => {
      raf = 0;
      if (!target || !target.isConnected) {
        setBox(null);
        return;
      }
      const rect = target.getBoundingClientRect();
      setBox({
        name: target.getAttribute('data-c') ?? '',
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      });
    };
    const schedule = () => {
      raf ||= requestAnimationFrame(measure);
    };
    const onMove = (event: PointerEvent) => {
      target = event.target instanceof Element ? event.target.closest('[data-c]') : null;
      schedule();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(raf);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div className="inspector" aria-hidden="true">
      {box ? (
        <div className="inspector__box" style={{ transform: `translate(${box.left}px, ${box.top}px)`, width: box.width, height: box.height }}>
          <span className={`inspector__tag${box.top < 76 ? ' is-inside' : ''}`}>
            &lt;{box.name}&gt;
            <b>
              {Math.round(box.width)} × {Math.round(box.height)}
            </b>
          </span>
        </div>
      ) : null}
      <div className="inspector__banner">
        <span className="dot dot--live" />
        Layout bounds on · hover any block · press <kbd>I</kbd> to exit
      </div>
    </div>
  );
}
