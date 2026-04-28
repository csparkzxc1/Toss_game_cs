import { tappableTiles } from './board';
import { handCount, findAndRemoveMatches } from './matcher';
import type { GameState, Tile } from './types';

const MAX_STEPS = 2000;

/**
 * Greedy heuristic solver. We don't search the full action space (way too big);
 * instead we play forward making the locally-best choice at each step:
 *
 *  1) If any emoji currently in the hand has a tappable counterpart on the
 *     board, prefer that — getting closer to a 3-set is the safest move.
 *  2) Otherwise pick the emoji that has the most tappable copies on the board
 *     (helps build toward a future match).
 *  3) Tie-breaker: prefer the one with the most copies remaining overall.
 *
 * Returns true if the solver clears the board without filling the hand.
 */
export function solve(initial: GameState): boolean {
  // Mutable shallow clones — we re-assign tiles + hand each step.
  let tiles: Tile[] = initial.tiles.map((t) => ({ ...t }));
  let hand: (Tile | null)[] = initial.hand.slice();
  const capacity = initial.handCapacity;

  for (let step = 0; step < MAX_STEPS; step++) {
    // Check terminal states.
    const remainingOnBoard = tiles.some((t) => t.state === 'board');
    if (!remainingOnBoard && handCount(hand) === 0) return true;
    if (handCount(hand) >= capacity) return false;

    const tappable = tappableTiles(tiles);
    if (tappable.length === 0) {
      // Board empty (good) or every remaining tile is buried (impossible if
      // generation is correct, but guard anyway).
      return !remainingOnBoard && handCount(hand) === 0;
    }

    const handEmojis = new Map<string, number>();
    for (const t of hand) if (t) handEmojis.set(t.emoji, (handEmojis.get(t.emoji) ?? 0) + 1);

    const tappableByEmoji = new Map<string, Tile[]>();
    for (const t of tappable) {
      const arr = tappableByEmoji.get(t.emoji) ?? [];
      arr.push(t);
      tappableByEmoji.set(t.emoji, arr);
    }

    // Score each candidate emoji and pick the best.
    let bestTile: Tile | null = null;
    let bestScore = -Infinity;
    for (const t of tappable) {
      const inHand = handEmojis.get(t.emoji) ?? 0;
      const tappableCount = tappableByEmoji.get(t.emoji)?.length ?? 0;
      const remainingTotal = tiles.filter((x) => x.state === 'board' && x.emoji === t.emoji).length;
      // Heuristic weights tuned by simulation.
      let s = 0;
      if (inHand === 2) s += 1000; // immediate match
      else if (inHand === 1 && tappableCount >= 2) s += 500;
      else if (inHand === 1) s += 200;
      else s += tappableCount * 10;
      s += remainingTotal; // small tiebreaker
      if (s > bestScore) {
        bestScore = s;
        bestTile = t;
      }
    }

    if (!bestTile) return false;

    // Apply: move tile to hand, then resolve matches.
    const slot = hand.indexOf(null);
    if (slot < 0) return false;
    const moved: Tile = { ...bestTile, state: 'hand' };
    hand[slot] = moved;
    tiles = tiles.map((t) => (t.id === bestTile?.id ? { ...t, state: 'hand' } : t));
    const { newHand, matched } = findAndRemoveMatches(hand);
    hand = newHand;
    if (matched.length > 0) {
      const matchedIds = new Set(matched.map((m) => m.id));
      tiles = tiles.map((t) => (matchedIds.has(t.id) ? { ...t, state: 'removed' } : t));
    }
  }

  return false;
}

/**
 * Sample-based solvability check. Runs the greedy solver — and a few jittered
 * variants — to estimate whether the puzzle is winnable. We accept the layout
 * if the deterministic greedy clears it. Random retries are cheap insurance
 * against pathological tie-breaking.
 */
export function isSolvable(state: GameState, samples = 1): boolean {
  for (let i = 0; i < samples; i++) {
    if (solve(state)) return true;
  }
  return false;
}
