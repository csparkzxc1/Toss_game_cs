import { describe, expect, it } from 'vitest';
import { reducer } from './engine';
import type { GameState, Tile } from './types';

const tile = (id: string, emoji: string, col: number, row: number, layer = 0): Tile => ({
  id,
  emoji,
  bgColor: '#fff',
  pos: { col, row, layer },
  state: 'board',
});

const baseState = (tiles: Tile[]): GameState => ({
  level: 1,
  themeId: 'animal',
  seed: 'test',
  tiles,
  hand: new Array(7).fill(null),
  handCapacity: 7,
  baseHandCapacity: 7,
  score: 0,
  startedAt: 0,
  elapsedMs: 0,
  timeLimitMs: 60_000,
  status: 'playing',
  history: [],
  powerupsUsed: 0,
  reviveUsed: false,
  matchedCount: 0,
  totalTiles: tiles.length,
});

describe('engine reducer', () => {
  it('TAP_TILE moves a board tile to the hand', () => {
    const t = tile('a', '🐶', 0, 0);
    const s = baseState([t]);
    const next = reducer(s, { type: 'TAP_TILE', tileId: 'a' });
    expect(next.hand.filter(Boolean)).toHaveLength(1);
    expect(next.tiles[0]?.state).toBe('hand');
  });

  it('TAP_TILE clears 3 of a kind and removes them', () => {
    const tiles = [
      tile('a', '🐶', 0, 0),
      tile('b', '🐶', 1, 0),
      tile('c', '🐶', 2, 0),
    ];
    let s = baseState(tiles);
    s = reducer(s, { type: 'TAP_TILE', tileId: 'a' });
    s = reducer(s, { type: 'TAP_TILE', tileId: 'b' });
    s = reducer(s, { type: 'TAP_TILE', tileId: 'c' });
    expect(s.hand.every((x) => x === null)).toBe(true);
    expect(s.tiles.every((t) => t.state === 'removed')).toBe(true);
    expect(s.status).toBe('cleared');
    expect(s.matchedCount).toBe(3);
  });

  it('blocks tapping a tile beneath another layer', () => {
    const a = tile('a', '🐶', 0, 0, 0);
    const b = tile('b', '🐱', 0, 0, 1);
    const s = baseState([a, b]);
    const next = reducer(s, { type: 'TAP_TILE', tileId: 'a' });
    expect(next.hand.every((x) => x === null)).toBe(true);
  });

  it('game over when hand fills with no match', () => {
    const tiles = [
      tile('a', '🐶', 0, 0),
      tile('b', '🐱', 1, 0),
      tile('c', '🐰', 2, 0),
      tile('d', '🦊', 3, 0),
      tile('e', '🐻', 4, 0),
      tile('f', '🐼', 5, 0),
      tile('g', '🐨', 6, 0),
    ];
    let s = baseState(tiles);
    for (const t of tiles) s = reducer(s, { type: 'TAP_TILE', tileId: t.id });
    expect(s.status).toBe('over');
  });

  it('TICK times out the game', () => {
    const s = baseState([tile('a', '🐶', 0, 0)]);
    const out = reducer(s, { type: 'TICK', deltaMs: 60_001 });
    expect(out.status).toBe('over');
  });

  it('USE_POWERUP_UNDO restores previous state', () => {
    const t = tile('a', '🐶', 0, 0);
    let s = baseState([t]);
    s = reducer(s, { type: 'TAP_TILE', tileId: 'a' });
    expect(s.tiles[0]?.state).toBe('hand');
    s = reducer(s, { type: 'USE_POWERUP_UNDO' });
    expect(s.tiles[0]?.state).toBe('board');
    expect(s.hand.every((x) => x === null)).toBe(true);
    expect(s.powerupsUsed).toBe(1);
  });

  it('USE_POWERUP_PLUS_TWO bumps capacity once only', () => {
    const s = baseState([]);
    const a = reducer(s, { type: 'USE_POWERUP_PLUS_TWO' });
    expect(a.handCapacity).toBe(9);
    const b = reducer(a, { type: 'USE_POWERUP_PLUS_TWO' });
    expect(b.handCapacity).toBe(9); // no double-up
  });

  it('USE_POWERUP_DRAW returns hand tiles to the board', () => {
    const tiles = [tile('a', '🐶', 0, 0), tile('b', '🐱', 1, 0)];
    let s = baseState(tiles);
    s = reducer(s, { type: 'TAP_TILE', tileId: 'a' });
    s = reducer(s, { type: 'TAP_TILE', tileId: 'b' });
    expect(s.hand.filter(Boolean)).toHaveLength(2);
    s = reducer(s, { type: 'USE_POWERUP_DRAW' });
    expect(s.hand.every((x) => x === null)).toBe(true);
    expect(s.tiles.every((t) => t.state === 'board')).toBe(true);
  });

  it('REVIVE only after game over and only once', () => {
    const tiles = [
      tile('a', '🐶', 0, 0),
      tile('b', '🐱', 1, 0),
      tile('c', '🐰', 2, 0),
      tile('d', '🦊', 3, 0),
      tile('e', '🐻', 4, 0),
      tile('f', '🐼', 5, 0),
      tile('g', '🐨', 6, 0),
    ];
    let s = baseState(tiles);
    for (const t of tiles) s = reducer(s, { type: 'TAP_TILE', tileId: t.id });
    expect(s.status).toBe('over');
    s = reducer(s, { type: 'REVIVE' });
    expect(s.status).toBe('playing');
    expect(s.reviveUsed).toBe(true);
    // second revive after a hypothetical second over: stays as-is
    const s2 = reducer({ ...s, status: 'over' }, { type: 'REVIVE' });
    expect(s2.reviveUsed).toBe(true);
    expect(s2.status).toBe('over');
  });
});
