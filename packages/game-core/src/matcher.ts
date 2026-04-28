import type { Tile } from './types';

/**
 * Scan the hand for any emoji that has 3+ copies. Remove the first 3 copies
 * found (left-to-right) and return the new hand + the matched tiles.
 *
 * Repeats until no more matches exist (matching one set may not enable another,
 * but we keep the loop for forward compatibility with chain rules).
 */
export function findAndRemoveMatches(hand: (Tile | null)[]): {
  newHand: (Tile | null)[];
  matched: Tile[];
} {
  let working = hand.slice();
  const matched: Tile[] = [];

  while (true) {
    const counts = new Map<string, number>();
    for (const t of working) {
      if (!t) continue;
      counts.set(t.emoji, (counts.get(t.emoji) ?? 0) + 1);
    }
    let target: string | null = null;
    for (const [emoji, n] of counts) {
      if (n >= 3) {
        target = emoji;
        break;
      }
    }
    if (!target) break;

    let removed = 0;
    const next: (Tile | null)[] = [];
    for (const t of working) {
      if (t && t.emoji === target && removed < 3) {
        matched.push({ ...t, state: 'matched' });
        next.push(null);
        removed++;
      } else {
        next.push(t);
      }
    }
    working = next;
  }

  return { newHand: compactHand(working), matched };
}

/**
 * Sort hand so same-emoji tiles cluster together, with non-null entries
 * pushed left and nulls trailing. Stable for tiles of the same emoji.
 */
export function compactHand(hand: (Tile | null)[]): (Tile | null)[] {
  const tiles = hand.filter((t): t is Tile => t !== null);
  tiles.sort((a, b) => a.emoji.localeCompare(b.emoji));
  const out: (Tile | null)[] = new Array(hand.length).fill(null);
  for (let i = 0; i < tiles.length; i++) out[i] = tiles[i] ?? null;
  return out;
}

export function handIsFull(hand: (Tile | null)[], capacity: number): boolean {
  let n = 0;
  for (const t of hand) if (t) n++;
  return n >= capacity;
}

export function handCount(hand: (Tile | null)[]): number {
  let n = 0;
  for (const t of hand) if (t) n++;
  return n;
}
