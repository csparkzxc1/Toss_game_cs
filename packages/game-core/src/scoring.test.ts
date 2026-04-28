import { describe, expect, it } from 'vitest';
import { computeScore } from './scoring';
import type { GameState } from './types';

const make = (overrides: Partial<GameState>): GameState => ({
  level: 1,
  themeId: 'animal',
  seed: 's',
  tiles: [],
  hand: [],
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
  totalTiles: 0,
  ...overrides,
});

describe('scoring', () => {
  it('3 stars when 50%+ time remaining and cleared', () => {
    const s = computeScore(make({ status: 'cleared', elapsedMs: 20_000 }));
    expect(s.stars).toBe(3);
    expect(s.total).toBeGreaterThan(0);
  });

  it('2 stars when 25-50% remaining', () => {
    const s = computeScore(make({ status: 'cleared', elapsedMs: 40_000 }));
    expect(s.stars).toBe(2);
  });

  it('1 star when cleared late', () => {
    const s = computeScore(make({ status: 'cleared', elapsedMs: 55_000 }));
    expect(s.stars).toBe(1);
  });

  it('0 stars when not cleared', () => {
    const s = computeScore(make({ status: 'over', elapsedMs: 60_000 }));
    expect(s.stars).toBe(0);
    expect(s.total).toBe(0);
  });

  it('powerup penalty is subtracted but score floors at 0', () => {
    const s = computeScore(make({ status: 'cleared', elapsedMs: 60_000, powerupsUsed: 100 }));
    expect(s.total).toBe(0);
  });
});
