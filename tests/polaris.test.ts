import { describe, expect, it } from 'vitest';

import { DEMO_PROMPTS, SYNC_ROUNDS, advance, commit, currentPrompt, shuffle, startRun, timeout, type Run } from '../src/lib/polaris';

/** Play a round so that it matches (or not) by peeking at what the seeded opponent will pick. */
function playRound(run: Run, match: boolean): Run {
  const them = commit(run, 'A').them!;
  const mine = match ? them : them === 'A' ? 'B' : 'A';
  return commit(run, mine);
}

describe('Polaris engine', () => {
  it('replays identically from the same seed', () => {
    const a = commit(startRun('sync', DEMO_PROMPTS, 11), 'A');
    const b = commit(startRun('sync', DEMO_PROMPTS, 11), 'A');
    expect(a).toEqual(b);
  });

  it('ends a run on the first mismatch and keeps the streak achieved', () => {
    let run = startRun('streak', DEMO_PROMPTS, 3);
    run = advance(playRound(run, true));
    run = advance(playRound(run, true));
    run = advance(playRound(run, false));
    expect(run.phase).toBe('over');
    expect(run.streak).toBe(2);
  });

  it('finishes Find Sync as a perfect run after five matches', () => {
    let run = startRun('sync', DEMO_PROMPTS, 5);
    for (let i = 0; i < SYNC_ROUNDS; i += 1) run = advance(playRound(run, true));
    expect(run.phase).toBe('perfect');
    expect(run.streak).toBe(SYNC_ROUNDS);
  });

  it('has no cap in streak mode and never repeats a prompt across a reshuffle', () => {
    let run = startRun('streak', DEMO_PROMPTS, 9);
    let previous = '';
    for (let i = 0; i < 200; i += 1) {
      expect(currentPrompt(run).id).not.toBe(previous);
      previous = currentPrompt(run).id;
      run = advance(playRound(run, true));
      expect(run.phase).toBe('asking');
    }
    expect(run.streak).toBe(200);
  });

  it('shows every prompt once before any repeats', () => {
    let run = startRun('streak', DEMO_PROMPTS, 21);
    const seen = new Set<string>();
    for (let i = 0; i < DEMO_PROMPTS.length; i += 1) {
      seen.add(currentPrompt(run).id);
      run = advance(playRound(run, true));
    }
    expect(seen.size).toBe(DEMO_PROMPTS.length);
  });

  it('resolves a timeout as a random pick, exactly once', () => {
    const run = startRun('sync', DEMO_PROMPTS, 8);
    const timedOut = timeout(run);
    expect(timedOut.phase).toBe('reveal');
    expect(timedOut.origin).toBe('timeout_random');
    expect(timedOut.you).not.toBeNull();
    // A duplicate deadline, a late tap or a re-render must not reroll.
    expect(timeout(timedOut)).toBe(timedOut);
    expect(commit(timedOut, 'A')).toBe(timedOut);
  });

  it('samples timeout picks fairly across seeds', () => {
    let a = 0;
    for (let seed = 1; seed <= 400; seed += 1) {
      if (timeout(startRun('sync', DEMO_PROMPTS, seed)).you === 'A') a += 1;
    }
    expect(a).toBeGreaterThan(150);
    expect(a).toBeLessThan(250);
  });

  it('shuffle keeps every prompt and honours avoidFirst', () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const { deck } = shuffle(DEMO_PROMPTS, seed, 'coffee-tea');
      expect(deck).toHaveLength(DEMO_PROMPTS.length);
      expect(new Set(deck.map((prompt) => prompt.id)).size).toBe(DEMO_PROMPTS.length);
      expect(deck[0]!.id).not.toBe('coffee-tea');
    }
  });
});
