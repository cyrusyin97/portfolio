import { useEffect, useRef, useState, type RefObject } from 'react';

/* One shared observer drives every scroll reveal on the page. */
let revealObserver: IntersectionObserver | null = null;

function getRevealObserver(): IntersectionObserver {
  revealObserver ??= new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          // A data attribute, not a class: React rewrites className whenever it changes (a section
          // head gains `is-closed` when folded), which would silently drop a class added here.
          entry.target.setAttribute('data-revealed', '');
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  return revealObserver;
}

/** Attach to an element carrying `data-reveal`; it fades up the first time it scrolls into view. */
export function useReveal<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = getRevealObserver();
    observer.observe(node);
    return () => observer.unobserve(node);
  }, []);
  return ref;
}

/** True while the element intersects the viewport (optionally latched after the first time). */
export function useInView<T extends HTMLElement>(options: { once?: boolean; rootMargin?: string } = {}): [RefObject<T | null>, boolean] {
  const { once = false, rootMargin = '0px' } = options;
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [once, rootMargin]);
  return [ref, inView];
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/** Measured animation-frame cadence, refreshed twice a second. This is the real number, not decoration. */
export function useFps(): number {
  const [fps, setFps] = useState(60);
  useEffect(() => {
    let frames = 0;
    let windowStart = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      frames += 1;
      const elapsed = now - windowStart;
      if (elapsed >= 500) {
        setFps(Math.round((frames * 1000) / elapsed));
        frames = 0;
        windowStart = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return fps;
}

/** The id of the section currently crossing the middle of the viewport. */
export function useActiveSection(ids: readonly string[]): string {
  const [active, setActive] = useState(ids[0] ?? '');
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const id of ids) {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

/**
 * Element width tracked with a ResizeObserver. While the element is hidden (inside a collapsed
 * section) it reports zero; the last real width is kept so reopening does not shift the layout.
 */
export function useWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) setWidth(entry.contentRect.width);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

export type Reachability = 'checking' | 'up' | 'down';

/** One probe per URL per page load, shared by every component that asks. */
const probes = new Map<string, Promise<boolean>>();

function probe(url: string, timeoutMs: number): Promise<boolean> {
  let result = probes.get(url);
  if (!result) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    result = fetch(url, { mode: 'no-cors', cache: 'no-store', referrerPolicy: 'no-referrer', signal: controller.signal })
      .then(() => true, () => false)
      .finally(() => window.clearTimeout(timer));
    probes.set(url, result);
  }
  return result;
}

/**
 * Whether another origin answers at all, checked with a no-cors request. The response is opaque,
 * so this tells a server that is up from one that is off or has no DNS, and nothing more.
 */
export function useReachable(url: string | undefined, timeoutMs = 5000): Reachability {
  const [state, setState] = useState<Reachability>(url ? 'checking' : 'down');
  useEffect(() => {
    if (!url) {
      setState('down');
      return;
    }
    let current = true;
    void probe(url, timeoutMs).then((up) => current && setState(up ? 'up' : 'down'));
    return () => {
      current = false;
    };
  }, [url, timeoutMs]);
  return state;
}
