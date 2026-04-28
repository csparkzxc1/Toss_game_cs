import type { ActionLogEntry } from '@sammae/shared';
import { reducer } from './engine';
import type { Action, GameState } from './types';
import { computeScore } from './scoring';

/**
 * Re-run a logged action stream against a freshly generated state. Used
 * server-side to verify scores. Drops actions that don't apply (a malicious
 * client could attempt impossible taps; reducer ignores those, so the final
 * score will diverge if the log is fabricated).
 */
export function replay(initial: GameState, log: ActionLogEntry[]): GameState {
  let state = initial;
  let lastT = 0;

  for (const entry of log) {
    const dt = Math.max(0, entry.t - lastT);
    if (dt > 0) state = reducer(state, { type: 'TICK', deltaMs: dt });
    lastT = entry.t;

    const action = toAction(entry);
    if (action) state = reducer(state, action);

    if (state.status !== 'playing') break;
  }

  return state;
}

function toAction(entry: ActionLogEntry): Action | null {
  switch (entry.type) {
    case 'TAP_TILE': {
      const id = entry.payload?.tileId;
      return typeof id === 'string' ? { type: 'TAP_TILE', tileId: id } : null;
    }
    case 'USE_POWERUP_UNDO':
      return { type: 'USE_POWERUP_UNDO' };
    case 'USE_POWERUP_DRAW':
      return { type: 'USE_POWERUP_DRAW' };
    case 'USE_POWERUP_SHUFFLE':
      return { type: 'USE_POWERUP_SHUFFLE' };
    case 'USE_POWERUP_PLUS_TWO':
      return { type: 'USE_POWERUP_PLUS_TWO' };
    case 'REVIVE':
      return { type: 'REVIVE' };
  }
}

/** Re-compute the canonical score from initial state + log. */
export function verifyScore(initial: GameState, log: ActionLogEntry[]): number {
  return computeScore(replay(initial, log)).total;
}
