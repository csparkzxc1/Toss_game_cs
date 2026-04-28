import { describe, expect, it } from 'vitest';
import { generateLevel } from './generator';
import { reducer } from './engine';
import { computeScore } from './scoring';
import { replay, verifyScore } from './replay';
import { isTappable } from './board';
import type { ActionLogEntry } from '@sammae/shared';
import type { Theme } from './types';

const theme: Theme = {
  id: 'animal',
  name: 'test',
  unlockType: 'free',
  palette: { primary: '#000', secondary: '#000', bg: '#fff' },
  tiles: Array.from({ length: 18 }, (_, i) => ({
    emoji: String.fromCodePoint(0x1f436 + i),
    bgColor: '#fff',
    label: `t${i}`,
  })),
};

describe('replay parity', () => {
  it('client run equals server replay', () => {
    const initial = generateLevel({ level: 1, theme, seed: 'replay-1' });

    let state = initial;
    const log: ActionLogEntry[] = [];
    let elapsed = 0;
    const TICK = 50;

    let safety = 5000;
    while (state.status === 'playing' && safety-- > 0) {
      state = reducer(state, { type: 'TICK', deltaMs: TICK });
      elapsed += TICK;

      // Pick the same heuristic the bot uses but stop after a sensible
      // number of taps to keep the test fast.
      const board = state.tiles.filter((t) => t.state === 'board');
      if (board.length === 0) break;
      const tappable = board.find((t) => isTappable(t, state.tiles));
      if (!tappable) break;
      log.push({ t: elapsed, type: 'TAP_TILE', payload: { tileId: tappable.id } });
      state = reducer(state, { type: 'TAP_TILE', tileId: tappable.id });
    }

    const replayed = replay(initial, log);
    expect(replayed.status).toBe(state.status);
    expect(replayed.matchedCount).toBe(state.matchedCount);
    expect(verifyScore(initial, log)).toBe(computeScore(state).total);
  });
});
