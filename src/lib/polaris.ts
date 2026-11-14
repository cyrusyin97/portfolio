/**
 * The Polaris round loop as a pure, seedable state machine.
 *
 * Mirrors the rules of the Flutter app's Dart engine:
 *   • Find Sync    – five prompts; five matches is a perfect run.
 *   • Streak       – uncapped; the first mismatch ends the run.
 *   • A decision timeout picks A or B at random exactly once and resolves like a normal choice.
 *
 * All randomness flows from `seed`, so a run replays identically in tests.
 */

export type Choice = 'A' | 'B';
export type Mode = 'sync' | 'streak';
export type Origin = 'manual' | 'timeout_random';
export type Phase = 'asking' | 'reveal' | 'over' | 'perfect';

export interface Prompt {
  id: string;
  a: string;
  b: string;
  /** Probability that the simulated opponent picks A. */
  pA: number;
}

export interface Run {
  mode: Mode;
  phase: Phase;
  /** Zero-based index of the current round. */
  round: number;
  streak: number;
  deck: Prompt[];
  cursor: number;
  seed: number;
  you: Choice | null;
  them: Choice | null;
  origin: Origin | null;
  aligned: boolean | null;
}

export const SYNC_ROUNDS = 5;
export const DECISION_MS = 5000;

function next(seed: number): { value: number; seed: number } {
  const s = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return { value: ((t ^ (t >>> 14)) >>> 0) / 4294967296, seed: s };
}

/**
 * Fisher–Yates shuffle from a seed. When `avoidFirst` is given, that prompt never opens the
 * new cycle, so a reshuffle cannot repeat the previous cycle's final prompt back to back.
 */
export function shuffle(prompts: readonly Prompt[], seed: number, avoidFirst?: string): { deck: Prompt[]; seed: number } {
  const deck = [...prompts];
  let s = seed;
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const roll = next(s);
    s = roll.seed;
    const j = Math.floor(roll.value * (i + 1));
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  if (avoidFirst && deck.length > 1 && deck[0]!.id === avoidFirst) {
    [deck[0], deck[1]] = [deck[1]!, deck[0]!];
  }
  return { deck, seed: s };
}

export function startRun(mode: Mode, prompts: readonly Prompt[], seed: number): Run {
  const shuffled = shuffle(prompts, seed);
  return {
    mode,
    phase: 'asking',
    round: 0,
    streak: 0,
    deck: shuffled.deck,
    cursor: 0,
    seed: shuffled.seed,
    you: null,
    them: null,
    origin: null,
    aligned: null,
  };
}

export function currentPrompt(run: Run): Prompt {
  return run.deck[run.cursor]!;
}

/** Lock in a manual choice and resolve the round against the simulated opponent. */
export function commit(run: Run, choice: Choice, origin: Origin = 'manual'): Run {
  if (run.phase !== 'asking') return run; // a second tap or a late deadline changes nothing
  const roll = next(run.seed);
  const them: Choice = roll.value < currentPrompt(run).pA ? 'A' : 'B';
  const aligned = them === choice;
  return {
    ...run,
    phase: 'reveal',
    seed: roll.seed,
    you: choice,
    them,
    origin,
    aligned,
    streak: aligned ? run.streak + 1 : run.streak,
  };
}

/** The decision clock ran out: sample a fair pick once, then resolve it like any other. */
export function timeout(run: Run): Run {
  if (run.phase !== 'asking') return run;
  const roll = next(run.seed);
  return commit({ ...run, seed: roll.seed }, roll.value < 0.5 ? 'A' : 'B', 'timeout_random');
}

/** Leave the reveal: advance on a match, end the run on a mismatch. */
export function advance(run: Run): Run {
  if (run.phase !== 'reveal') return run;
  if (!run.aligned) return { ...run, phase: 'over' };
  if (run.mode === 'sync' && run.round + 1 >= SYNC_ROUNDS) return { ...run, phase: 'perfect' };

  let { deck, cursor, seed } = run;
  cursor += 1;
  if (cursor >= deck.length) {
    const reshuffled = shuffle(deck, seed, deck[deck.length - 1]!.id);
    deck = reshuffled.deck;
    seed = reshuffled.seed;
    cursor = 0;
  }
  return {
    ...run,
    phase: 'asking',
    round: run.round + 1,
    deck,
    cursor,
    seed,
    you: null,
    them: null,
    origin: null,
    aligned: null,
  };
}

/** Original demo prompts written for this page; the app ships its own reviewed pack. */
export const DEMO_PROMPTS: readonly Prompt[] = [
  { id: 'window-aisle', a: 'Window seat', b: 'Aisle seat', pA: 0.62 },
  { id: 'coffee-tea', a: 'Coffee first', b: 'Tea first', pA: 0.58 },
  { id: 'sunrise-sunset', a: 'Catch the sunrise', b: 'Catch the sunset', pA: 0.34 },
  { id: 'beach-mountain', a: 'Beach week', b: 'Mountain week', pA: 0.5 },
  { id: 'plan-wing', a: 'Plan every stop', b: 'Wing the whole trip', pA: 0.47 },
  { id: 'owl-lark', a: 'Up before dawn', b: 'Up past midnight', pA: 0.4 },
  { id: 'cook-out', a: 'Cook at home', b: 'Eat out', pA: 0.45 },
  { id: 'call-text', a: 'Call them', b: 'Send a voice note', pA: 0.42 },
  { id: 'stairs-lift', a: 'Take the stairs', b: 'Wait for the lift', pA: 0.36 },
  { id: 'sweet-savoury', a: 'Sweet breakfast', b: 'Savoury breakfast', pA: 0.38 },
  { id: 'book-film', a: 'Read the book', b: 'Watch the film', pA: 0.44 },
  { id: 'rain-heat', a: 'Rainy afternoon', b: 'Blazing afternoon', pA: 0.6 },
];
