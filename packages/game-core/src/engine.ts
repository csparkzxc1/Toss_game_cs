import { isTappable } from './board';
import { compactHand, findAndRemoveMatches, handCount, handIsFull } from './matcher';
import type { Action, GameState, HistoryEntry, Tile } from './types';
import { Rng } from './rng';

const HISTORY_MAX = 5;
const PLUS_TWO_CAPACITY_DELTA = 2;
const REVIVE_RETURN_COUNT = 3;

export function reducer(state: GameState, action: Action): GameState {
  if (state.status !== 'playing' && action.type !== 'REVIVE') return state;

  switch (action.type) {
    case 'TAP_TILE':
      return tapTile(state, action.tileId);
    case 'TICK':
      return tick(state, action.deltaMs);
    case 'USE_POWERUP_UNDO':
      return undo(state);
    case 'USE_POWERUP_DRAW':
      return drawPowerup(state);
    case 'USE_POWERUP_SHUFFLE':
      return shufflePowerup(state);
    case 'USE_POWERUP_PLUS_TWO':
      return plusTwoPowerup(state);
    case 'REVIVE':
      return revive(state);
  }
}

function snapshot(state: GameState): HistoryEntry {
  const tilesById: Record<string, { state: HistoryEntry['tilesById'][string]['state']; pos: HistoryEntry['tilesById'][string]['pos'] }> = {};
  for (const t of state.tiles) {
    tilesById[t.id] = { state: t.state, pos: t.pos };
  }
  return {
    hand: state.hand.slice(),
    tilesById,
    handCapacity: state.handCapacity,
    matchedCount: state.matchedCount,
  };
}

function pushHistory(state: GameState): GameState {
  const next = state.history.slice(-HISTORY_MAX + 1);
  next.push(snapshot(state));
  return { ...state, history: next };
}

function tapTile(state: GameState, tileId: string): GameState {
  const tile = state.tiles.find((t) => t.id === tileId);
  if (!tile) return state;
  if (!isTappable(tile, state.tiles)) return state;
  if (handIsFull(state.hand, state.handCapacity)) return state;

  const withHistory = pushHistory(state);

  const slot = withHistory.hand.indexOf(null);
  if (slot < 0) return state;
  const moved: Tile = { ...tile, state: 'hand' };
  const newHandRaw = withHistory.hand.slice();
  newHandRaw[slot] = moved;

  const newTiles = withHistory.tiles.map((t) =>
    t.id === tile.id ? { ...t, state: 'hand' as const } : t,
  );

  const { newHand, matched } = findAndRemoveMatches(newHandRaw);
  let matchedCount = withHistory.matchedCount;
  let nextTiles = newTiles;
  if (matched.length > 0) {
    const ids = new Set(matched.map((m) => m.id));
    nextTiles = nextTiles.map((t) => (ids.has(t.id) ? { ...t, state: 'removed' as const } : t));
    matchedCount += matched.length;
  }

  const compactedHand = compactHand(newHand);
  const remainingOnBoard = nextTiles.some((t) => t.state === 'board');
  const remainingInHand = handCount(compactedHand);

  let status: GameState['status'] = 'playing';
  if (!remainingOnBoard && remainingInHand === 0) status = 'cleared';
  else if (remainingInHand >= state.handCapacity) status = 'over';

  return {
    ...withHistory,
    tiles: nextTiles,
    hand: compactedHand,
    matchedCount,
    status,
  };
}

function tick(state: GameState, deltaMs: number): GameState {
  const elapsed = state.elapsedMs + deltaMs;
  if (elapsed >= state.timeLimitMs) {
    return { ...state, elapsedMs: state.timeLimitMs, status: 'over' };
  }
  return { ...state, elapsedMs: elapsed };
}

function undo(state: GameState): GameState {
  const last = state.history[state.history.length - 1];
  if (!last) return state;
  const tiles = state.tiles.map((t) => {
    const snap = last.tilesById[t.id];
    if (!snap) return t;
    return { ...t, state: snap.state, pos: snap.pos };
  });
  return {
    ...state,
    tiles,
    hand: last.hand.slice(),
    handCapacity: last.handCapacity,
    matchedCount: last.matchedCount,
    history: state.history.slice(0, -1),
    powerupsUsed: state.powerupsUsed + 1,
  };
}

function drawPowerup(state: GameState): GameState {
  // Pull up to 3 tiles from hand back to board (top of their original cells).
  const handTiles = state.hand.filter((t): t is Tile => t !== null).slice(0, 3);
  if (handTiles.length === 0) return state;
  const withHistory = pushHistory(state);
  const ids = new Set(handTiles.map((t) => t.id));

  // Compute new top layer per cell (one above current max).
  const newTiles = withHistory.tiles.map((t) => {
    if (!ids.has(t.id)) return t;
    const sameCell = withHistory.tiles.filter(
      (x) => x.state === 'board' && x.pos.col === t.pos.col && x.pos.row === t.pos.row,
    );
    const maxLayer = sameCell.reduce((m, x) => Math.max(m, x.pos.layer), -1);
    return {
      ...t,
      state: 'board' as const,
      pos: { ...t.pos, layer: maxLayer + 1 },
    };
  });

  const newHand = withHistory.hand.map((t) => (t && ids.has(t.id) ? null : t));

  return {
    ...withHistory,
    tiles: newTiles,
    hand: compactHand(newHand),
    powerupsUsed: state.powerupsUsed + 1,
  };
}

function shufflePowerup(state: GameState): GameState {
  const withHistory = pushHistory(state);
  const board = withHistory.tiles.filter((t) => t.state === 'board');
  if (board.length < 2) return state;
  const positions = board.map((t) => t.pos);
  const rng = new Rng(`${state.seed}#shuffle#${state.elapsedMs}`);
  const shuffled = rng.shuffle(positions);
  const updated = withHistory.tiles.map((t) => {
    if (t.state !== 'board') return t;
    const idx = board.indexOf(t);
    const newPos = shuffled[idx];
    return newPos ? { ...t, pos: newPos } : t;
  });
  return {
    ...withHistory,
    tiles: updated,
    powerupsUsed: state.powerupsUsed + 1,
  };
}

function plusTwoPowerup(state: GameState): GameState {
  if (state.handCapacity > state.baseHandCapacity) return state; // already used
  return {
    ...state,
    handCapacity: state.handCapacity + PLUS_TWO_CAPACITY_DELTA,
    powerupsUsed: state.powerupsUsed + 1,
  };
}

function revive(state: GameState): GameState {
  if (state.status !== 'over') return state;
  if (state.reviveUsed) return state;
  // Move up to N tiles from the hand back to the board (top of cell).
  const handTiles = state.hand.filter((t): t is Tile => t !== null).slice(0, REVIVE_RETURN_COUNT);
  const ids = new Set(handTiles.map((t) => t.id));
  const newTiles = state.tiles.map((t) => {
    if (!ids.has(t.id)) return t;
    const sameCell = state.tiles.filter(
      (x) => x.state === 'board' && x.pos.col === t.pos.col && x.pos.row === t.pos.row,
    );
    const maxLayer = sameCell.reduce((m, x) => Math.max(m, x.pos.layer), -1);
    return { ...t, state: 'board' as const, pos: { ...t.pos, layer: maxLayer + 1 } };
  });
  const newHand = state.hand.map((t) => (t && ids.has(t.id) ? null : t));
  return {
    ...state,
    tiles: newTiles,
    hand: compactHand(newHand),
    status: 'playing',
    reviveUsed: true,
  };
}

export function createInitialState(state: GameState, startedAt: number): GameState {
  return { ...state, startedAt, elapsedMs: 0, status: 'playing' };
}
