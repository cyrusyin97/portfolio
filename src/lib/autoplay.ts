/**
 * Feed autoplay orchestration, reduced to its core decision:
 * "given what is on screen right now, which single card may play?"
 *
 * Pure functions only, so the policy can be unit tested without a DOM.
 */

export interface CardBox {
  id: string;
  /** Offset from the top of the scroll content, in px. */
  top: number;
  height: number;
  /** Static image cards never claim the player. */
  playable: boolean;
}

export interface Viewport {
  /** Current scroll offset, in px. */
  top: number;
  height: number;
}

export interface PickOptions {
  /** Minimum visible fraction (0–1) a card needs before it may start. */
  threshold: number;
  /** The card that is playing now, if any. It keeps the player while it stays eligible. */
  current?: string | null;
}

/** Fraction of the card's own height that is inside the viewport, 0–1. */
export function visibleRatio(card: CardBox, viewport: Viewport): number {
  if (card.height <= 0 || viewport.height <= 0) return 0;
  const top = Math.max(card.top, viewport.top);
  const bottom = Math.min(card.top + card.height, viewport.top + viewport.height);
  return Math.max(0, bottom - top) / card.height;
}

function distanceToCenter(card: CardBox, viewport: Viewport): number {
  return Math.abs(card.top + card.height / 2 - (viewport.top + viewport.height / 2));
}

/**
 * Choose the one card that owns playback.
 *
 * 1. Only playable cards at or above the visibility threshold are eligible.
 * 2. The current card is sticky: it keeps playing while eligible, which avoids
 *    flapping between two neighbours during a slow scroll.
 * 3. Otherwise the most visible card wins; ties go to the one nearest the viewport centre,
 *    then to feed order.
 */
export function pickActive(cards: readonly CardBox[], viewport: Viewport, options: PickOptions): string | null {
  const eligible = cards
    .filter((card) => card.playable)
    .map((card) => ({ card, ratio: visibleRatio(card, viewport) }))
    .filter(({ ratio }) => ratio >= options.threshold && ratio > 0);

  if (eligible.length === 0) return null;
  if (options.current && eligible.some(({ card }) => card.id === options.current)) {
    return options.current;
  }

  let best = eligible[0]!;
  for (const candidate of eligible.slice(1)) {
    const moreVisible = candidate.ratio > best.ratio + 1e-6;
    const equallyVisible = Math.abs(candidate.ratio - best.ratio) <= 1e-6;
    if (
      moreVisible ||
      (equallyVisible && distanceToCenter(candidate.card, viewport) < distanceToCenter(best.card, viewport))
    ) {
      best = candidate;
    }
  }
  return best.card.id;
}
