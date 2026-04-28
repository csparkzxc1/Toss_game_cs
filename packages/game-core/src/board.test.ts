import { describe, expect, it } from 'vitest';
import { isTappable, tappableTiles, topLayerAt } from './board';
import type { Tile } from './types';

const t = (id: string, col: number, row: number, layer: number): Tile => ({
  id,
  emoji: '🐶',
  bgColor: '#fff',
  pos: { col, row, layer },
  state: 'board',
});

describe('board', () => {
  it('topmost-layer tile is tappable', () => {
    const a = t('a', 0, 0, 0);
    const b = t('b', 0, 0, 1);
    expect(isTappable(b, [a, b])).toBe(true);
    expect(isTappable(a, [a, b])).toBe(false);
  });

  it('topLayerAt picks the highest layer', () => {
    const a = t('a', 1, 1, 0);
    const b = t('b', 1, 1, 2);
    const c = t('c', 1, 1, 1);
    expect(topLayerAt([a, b, c], { col: 1, row: 1 })?.id).toBe('b');
  });

  it('tappableTiles only returns top of each cell', () => {
    const a = t('a', 0, 0, 0);
    const b = t('b', 0, 0, 1);
    const c = t('c', 1, 0, 0);
    const all = tappableTiles([a, b, c]).map((x) => x.id).sort();
    expect(all).toEqual(['b', 'c']);
  });

  it('non-board tiles are never tappable', () => {
    const a: Tile = { ...t('a', 0, 0, 0), state: 'hand' };
    expect(isTappable(a, [a])).toBe(false);
  });
});
