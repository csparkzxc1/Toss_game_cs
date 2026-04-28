import { create } from 'zustand';
import { reducer, type Action, type GameState } from '@sammae/game-core';
import type { ActionLogEntry } from '@sammae/shared';

type GameStore = {
  state: GameState | null;
  log: ActionLogEntry[];
  start: (initial: GameState) => void;
  dispatch: (action: Action) => void;
  reset: () => void;
};

const ACTION_LOG_TYPES: Record<Action['type'], ActionLogEntry['type'] | null> = {
  TAP_TILE: 'TAP_TILE',
  TICK: null, // not logged — server replays its own ticks
  USE_POWERUP_UNDO: 'USE_POWERUP_UNDO',
  USE_POWERUP_DRAW: 'USE_POWERUP_DRAW',
  USE_POWERUP_SHUFFLE: 'USE_POWERUP_SHUFFLE',
  USE_POWERUP_PLUS_TWO: 'USE_POWERUP_PLUS_TWO',
  REVIVE: 'REVIVE',
};

export const useGameStore = create<GameStore>((set, get) => ({
  state: null,
  log: [],
  start: (initial) => set({ state: initial, log: [] }),
  dispatch: (action) => {
    const cur = get().state;
    if (!cur) return;
    const next = reducer(cur, action);
    const t = next.elapsedMs;
    const entryType = ACTION_LOG_TYPES[action.type];
    const log = get().log;
    const newLog =
      entryType === null
        ? log
        : [
            ...log,
            {
              t,
              type: entryType,
              payload: action.type === 'TAP_TILE' ? { tileId: action.tileId } : undefined,
            },
          ];
    set({ state: next, log: newLog });
  },
  reset: () => set({ state: null, log: [] }),
}));
