import { describe, expect, it } from 'vitest';

import { pickActive, visibleRatio, type CardBox } from '../src/lib/autoplay';

const viewport = { top: 100, height: 400 }; // shows 100–500
const card = (id: string, top: number, height: number, playable = true): CardBox => ({ id, top, height, playable });

describe('visibleRatio', () => {
  it('is 1 for a card fully inside the viewport and 0 for one outside', () => {
    expect(visibleRatio(card('in', 150, 100), viewport)).toBe(1);
    expect(visibleRatio(card('above', 0, 100), viewport)).toBe(0);
    expect(visibleRatio(card('below', 500, 100), viewport)).toBe(0);
  });

  it('measures partial overlap against the card height', () => {
    expect(visibleRatio(card('top-edge', 50, 100), viewport)).toBeCloseTo(0.5);
    expect(visibleRatio(card('bottom-edge', 450, 200), viewport)).toBeCloseTo(0.25);
  });

  it('never divides by zero', () => {
    expect(visibleRatio(card('flat', 200, 0), viewport)).toBe(0);
    expect(visibleRatio(card('any', 200, 100), { top: 0, height: 0 })).toBe(0);
  });
});

describe('pickActive', () => {
  it('returns null when nothing playable clears the threshold', () => {
    const cards = [card('image', 150, 100, false), card('peek', 480, 200)];
    expect(pickActive(cards, viewport, { threshold: 0.6 })).toBeNull();
  });

  it('never picks a static card, however visible', () => {
    const cards = [card('image', 150, 300, false), card('video', 100, 100)];
    expect(pickActive(cards, viewport, { threshold: 0.6 })).toBe('video');
  });

  it('prefers the most visible card', () => {
    const cards = [card('partial', 20, 200), card('full', 250, 150)];
    expect(pickActive(cards, viewport, { threshold: 0.5 })).toBe('full');
  });

  it('breaks a visibility tie by distance to the viewport centre', () => {
    const cards = [card('edge', 100, 80), card('centre', 260, 80)];
    expect(pickActive(cards, viewport, { threshold: 0.6 })).toBe('centre');
  });

  it('keeps the current card while it stays eligible, to avoid flapping', () => {
    const cards = [card('current', 60, 100), card('challenger', 250, 100)];
    // current is 60% visible, challenger 100%: the challenger would win a fresh pick…
    expect(pickActive(cards, viewport, { threshold: 0.6 })).toBe('challenger');
    // …but the playing card holds the player until it drops below the threshold.
    expect(pickActive(cards, viewport, { threshold: 0.6, current: 'current' })).toBe('current');
    expect(pickActive(cards, viewport, { threshold: 0.7, current: 'current' })).toBe('challenger');
  });
});
