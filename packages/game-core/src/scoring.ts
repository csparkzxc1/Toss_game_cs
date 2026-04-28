import type { GameState } from './types';

export type ScoreBreakdown = {
  timeBonus: number;
  powerupPenalty: number;
  clearBonus: number;
  total: number;
  stars: 0 | 1 | 2 | 3;
};

export function computeScore(state: GameState): ScoreBreakdown {
  const remainingMs = Math.max(0, state.timeLimitMs - state.elapsedMs);
  const remainingSec = Math.floor(remainingMs / 1000);
  const cleared = state.status === 'cleared';

  const timeBonus = cleared ? remainingSec * 10 : 0;
  const powerupPenalty = state.powerupsUsed * -50;
  const clearBonus = cleared ? 1000 : 0;
  const total = Math.max(0, timeBonus + powerupPenalty + clearBonus);

  const remainingRatio = state.timeLimitMs > 0 ? remainingMs / state.timeLimitMs : 0;
  let stars: 0 | 1 | 2 | 3 = 0;
  if (cleared) {
    if (remainingRatio >= 0.5) stars = 3;
    else if (remainingRatio >= 0.25) stars = 2;
    else stars = 1;
  }

  return { timeBonus, powerupPenalty, clearBonus, total, stars };
}
