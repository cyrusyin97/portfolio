import { useEffect, useRef } from 'react';

import './backdrop.css';

/** Fixed blueprint grid with a soft light that trails the pointer. Purely decorative. */
export function Backdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia('(pointer: coarse)').matches) return;
    let raf = 0;
    let x = window.innerWidth * 0.7;
    let y = window.innerHeight * 0.3;
    const paint = () => {
      raf = 0;
      node.style.setProperty('--mx', `${x}px`);
      node.style.setProperty('--my', `${y}px`);
    };
    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      raf ||= requestAnimationFrame(paint);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="backdrop" ref={ref} aria-hidden="true">
      <div className="backdrop__grid" />
      <div className="backdrop__glow" />
      <div className="backdrop__grain" />
    </div>
  );
}
