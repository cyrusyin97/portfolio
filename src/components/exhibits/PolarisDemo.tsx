import { useEffect, useRef, useState } from 'react';

import {
  DECISION_MS,
  DEMO_PROMPTS,
  SYNC_ROUNDS,
  advance,
  commit,
  currentPrompt,
  startRun,
  timeout,
  type Choice,
  type Mode,
  type Run,
} from '../../lib/polaris';
import './polaris.css';

const REVEAL_MS = 1500;

/**
 * A playable web re-creation of the Polaris round loop, drawn with the app's own design
 * tokens. All rules live in lib/polaris.ts; this component owns only the clock and the pixels.
 */
export function PolarisDemo() {
  const [run, setRun] = useState<Run | null>(null);
  const [best, setBest] = useState(0);
  const [left, setLeft] = useState(1);
  const seed = useRef((Date.now() & 0xffff) + 1);

  const phase = run?.phase ?? 'home';
  const round = run?.round ?? -1;

  // Decision clock: wall-clock based, so a throttled tab cannot stretch the five seconds.
  useEffect(() => {
    if (phase !== 'asking') return;
    const startedAt = performance.now();
    setLeft(1);
    let raf = requestAnimationFrame(function tick(now) {
      const fraction = 1 - (now - startedAt) / DECISION_MS;
      if (fraction <= 0) {
        setLeft(0);
        setRun((current) => (current ? timeout(current) : current));
        return;
      }
      setLeft(fraction);
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [phase, round]);

  // Hold the reveal long enough to read, then move on.
  useEffect(() => {
    if (phase !== 'reveal') return;
    const id = window.setTimeout(() => setRun((current) => (current ? advance(current) : current)), REVEAL_MS);
    return () => window.clearTimeout(id);
  }, [phase, round]);

  useEffect(() => {
    if (run && run.streak > best) setBest(run.streak);
  }, [run, best]);

  const start = (mode: Mode) => {
    seed.current += 7919;
    setRun(startRun(mode, DEMO_PROMPTS, seed.current));
  };
  const pick = (choice: Choice) => setRun((current) => (current ? commit(current, choice) : current));

  return (
    <div className="pl-phone" data-c="PolarisDemo">
      <div className="pl-notch" aria-hidden="true" />
      <div className="pl-screen">
        <div className="pl-blob pl-blob--orange" aria-hidden="true" />
        <div className="pl-blob pl-blob--lime" aria-hidden="true" />
        {run ? <Play run={run} best={best} left={left} onPick={pick} onAgain={() => start(run.mode)} onHome={() => setRun(null)} /> : <Home best={best} onStart={start} />}
      </div>
    </div>
  );
}

function Home({ best, onStart }: { best: number; onStart: (mode: Mode) => void }) {
  return (
    <div className="pl-home">
      <p className="pl-wordmark">Polaris</p>
      <h5 className="pl-headline">
        Pick fast.
        <em>Think later.</em>
      </h5>
      <svg className="pl-squiggle" viewBox="0 0 140 12" aria-hidden="true">
        <path d="M2 7c12-8 22 6 34 0s22-6 34 0 22 6 34 0 22-6 34 0" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
      </svg>
      <p className="pl-copy">Five snap decisions. Find out how often your choices align.</p>
      <div className="pl-ring" aria-hidden="true">
        <i />
        <i />
      </div>
      <div className="pl-home__actions">
        <button type="button" className="pl-cta" onClick={() => onStart('sync')}>
          Find Sync
        </button>
        <button type="button" className="pl-cta pl-cta--paper" onClick={() => onStart('streak')}>
          Streak challenge
        </button>
        <p className="pl-small">{best > 0 ? `BEST STREAK · ${best}` : 'SIMULATED OPPONENT · PRACTICE'}</p>
      </div>
    </div>
  );
}

interface PlayProps {
  run: Run;
  best: number;
  left: number;
  onPick: (choice: Choice) => void;
  onAgain: () => void;
  onHome: () => void;
}

function Play({ run, best, left, onPick, onAgain, onHome }: PlayProps) {
  const prompt = currentPrompt(run);
  const asking = run.phase === 'asking';
  const ended = run.phase === 'over' || run.phase === 'perfect';
  const seconds = Math.max(0, (left * DECISION_MS) / 1000);

  const status = asking
    ? 'Tap to commit'
    : run.phase === 'perfect'
      ? 'Perfect run'
      : run.aligned
        ? 'In sync!'
        : run.phase === 'over'
          ? 'Run over'
          : 'Diverged';

  const card = (choice: Choice) => {
    const you = run.you === choice;
    const them = run.them === choice;
    const classes = [
      'pl-card',
      `pl-card--${choice.toLowerCase()}`,
      !asking && !you && !them ? 'is-faded' : '',
      !asking && you && them ? 'is-match' : '',
      !asking && you ? 'is-you' : '',
    ].join(' ');
    return (
      <button type="button" className={classes} disabled={!asking} onClick={() => onPick(choice)}>
        <span className="pl-card__head">
          <span className="pl-badge">{choice}</span>
          <span className="pl-pills">
            {!asking && you ? <span className="pl-pill">YOU</span> : null}
            {!asking && them ? <span className="pl-pill pl-pill--sim">SIM</span> : null}
          </span>
        </span>
        <span className="pl-card__text">{choice === 'A' ? prompt.a : prompt.b}</span>
        {!asking && you && them ? (
          <span className="pl-burst" aria-hidden="true">
            {Array.from({ length: 10 }, (_, index) => (
              <i key={index} style={{ ['--a' as string]: `${index * 36}deg` }} />
            ))}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <div className={`pl-play is-${run.phase}`}>
      <div className="pl-top">
        <div className={`pl-rail${left < 0.3 && asking ? ' is-hot' : ''}`}>
          <i style={{ transform: `scaleX(${asking ? left : 0})` }} />
        </div>
        <div className="pl-meta">
          {run.mode === 'sync' ? (
            <span className="pl-dots" aria-label={`Round ${run.round + 1} of ${SYNC_ROUNDS}`}>
              {Array.from({ length: SYNC_ROUNDS }, (_, index) => (
                <i key={index} className={index < run.streak ? 'is-done' : index === run.round && !ended ? 'is-now' : ''} />
              ))}
            </span>
          ) : (
            <span className="pl-streak">
              STREAK <b>{run.streak}</b> · BEST <b>{best}</b>
            </span>
          )}
          <span className="pl-secs">{asking ? `${seconds.toFixed(1)}s` : '—'}</span>
        </div>
      </div>

      {card('A')}
      {card('B')}

      <div className="pl-bottom" aria-live="polite">
        <p className={`pl-status${!asking && run.aligned ? ' is-good' : ''}${!asking && run.aligned === false ? ' is-bad' : ''}`} key={`${run.round}-${run.phase}`}>
          {status}
          {run.phase === 'perfect' ? <span> {SYNC_ROUNDS}/{SYNC_ROUNDS}</span> : null}
          {run.phase === 'over' ? <span> · streak {run.streak}</span> : null}
        </p>
        {!asking && run.origin === 'timeout_random' ? <p className="pl-small">TIME’S UP — PICKED {run.you} FOR YOU</p> : null}
        {ended ? (
          <div className="pl-end">
            <button type="button" className="pl-cta pl-cta--sm" onClick={onAgain}>
              Go again
            </button>
            <button type="button" className="pl-cta pl-cta--sm pl-cta--paper" onClick={onHome}>
              Home
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
