import { describe, expect, it } from 'vitest';
import { compactHand, findAndRemoveMatches, handCount, handIsFull } from './matcher';
import type { Tile } from './types';

const tile = (id: string, emoji: string): Tile => ({
  id,
  emoji,
  bgColor: '#fff',
  pos: { col: 0, row: 0, layer: 0 },
  state: 'hand',
});

describe('matcher', () => {
  it('removes a triplet of same emoji', () => {
    const hand = [tile('a', '🐶'), tile('b', '🐶'), tile('c', '🐶'), null, null, null, null];
    const { newHand, matched } = findAndRemoveMatches(hand);
    expect(matched).toHaveLength(3);
    expect(handCount(newHand)).toBe(0);
  });

  it('leaves singletons and pairs', () => {
    const hand = [tile('a', '🐶'), tile('b', '🐱'), tile('c', '🐶'), null, null, null, null];
    const { newHand, matched } = findAndRemoveMatches(hand);
    expect(matched).toHaveLength(0);
    expect(handCount(newHand)).toBe(3);
  });

  it('removes only the first 3 when 4 of a kind', () => {
    const hand = [
      tile('a', '🐶'),
      tile('b', '🐶'),
      tile('c', '🐶'),
      tile('d', '🐶'),
      null,
      null,
      null,
    ];
    const { newHand, matched } = findAndRemoveMatches(hand);
    expect(matched).toHaveLength(3);
    expect(handCount(newHand)).toBe(1);
  });

  it('compactHand groups same emojis together', () => {
    const hand = [tile('a', '🐶'), tile('b', '🐱'), tile('c', '🐶'), null, null, null, null];
    const out = compactHand(hand);
    const emojis = out.filter((t): t is Tile => !!t).map((t) => t.emoji);
    expect(emojis).toEqual(['🐱', '🐶', '🐶']); // sorted alphabetically by codepoint
  });

  it('handIsFull', () => {
    const full = new Array(7).fill(null).map((_, i) => tile(`t${i}`, '🐶'));
    expect(handIsFull(full, 7)).toBe(true);
    expect(handIsFull([null, null, null, null, null, null, null], 7)).toBe(false);
  });
});
