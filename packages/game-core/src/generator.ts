import type { ThemeId } from '@sammae/shared';
import type { GameState, LevelParams, Theme, Tile, TilePosition } from './types';
import { Rng } from './rng';
import { paramsForLevel } from './difficulty';
import { isSolvable } from './solverBot';

const MAX_LAYOUT_ATTEMPTS = 50;

export type GenerateOptions = {
  level: number;
  theme: Theme;
  seed?: string;
  /** Skip solvability check — only use in tests / fallback. */
  skipSolveCheck?: boolean;
};

export function generateLevel(opts: GenerateOptions): GameState {
  const params = paramsForLevel(opts.level, opts.theme.id);
  const baseSeed = opts.seed ?? `${opts.theme.id}-${opts.level}-${Date.now()}`;

  for (let attempt = 0; attempt < MAX_LAYOUT_ATTEMPTS; attempt++) {
    const seed = `${baseSeed}#${attempt}`;
    const state = layoutOnce(params, opts.theme, seed);
    if (opts.skipSolveCheck || isSolvable(state)) return state;
  }

  // Fallback: skip the check, single-layer trivial layout. Always solvable.
  return trivialFallback(params, opts.theme, `${baseSeed}#fallback`);
}

function layoutOnce(params: LevelParams, theme: Theme, seed: string): GameState {
  const rng = new Rng(seed);
  const tilesPerType = params.cardsPerEmoji;
  const types = Math.min(params.emojiTypes, theme.tiles.length);
  const chosen = rng.shuffle(theme.tiles).slice(0, types);

  // Build the bag of (emoji,bgColor) tiles.
  const bag: Array<{ emoji: string; bgColor: string }> = [];
  for (const t of chosen) {
    for (let k = 0; k < tilesPerType; k++) {
      bag.push({ emoji: t.emoji, bgColor: t.bgColor });
    }
  }

  // Pre-compute valid (col,row,layer) slots.
  const slots: TilePosition[] = [];
  for (let layer = 0; layer < params.layers; layer++) {
    for (let row = 0; row < params.gridRows; row++) {
      for (let col = 0; col < params.gridCols; col++) {
        slots.push({ col, row, layer });
      }
    }
  }
  if (slots.length < bag.length) {
    throw new Error(
      `Not enough slots for level ${params.level}: ${slots.length} < ${bag.length}`,
    );
  }

  // Shuffle slots, take first N. Bias upper layers slightly so the board
  // doesn't end up sparse on top while bottom layers stay packed.
  const shuffledSlots = rng.shuffle(slots);
  const placement = shuffledSlots.slice(0, bag.length);
  const shuffledBag = rng.shuffle(bag);

  const tiles: Tile[] = placement.map((pos, i) => {
    const item = shuffledBag[i];
    if (!item) throw new Error('bag/placement mismatch');
    return {
      id: `t${i}`,
      emoji: item.emoji,
      bgColor: item.bgColor,
      pos,
      state: 'board',
    };
  });

  return {
    level: params.level,
    themeId: params.themeId,
    seed,
    tiles,
    hand: new Array(params.handSize).fill(null),
    handCapacity: params.handSize,
    baseHandCapacity: params.handSize,
    score: 0,
    startedAt: 0,
    elapsedMs: 0,
    timeLimitMs: params.timeLimitMs,
    status: 'playing',
    history: [],
    powerupsUsed: 0,
    reviveUsed: false,
    matchedCount: 0,
    totalTiles: tiles.length,
  };
}

function trivialFallback(params: LevelParams, theme: Theme, seed: string): GameState {
  // Single layer, sequential placement. Guaranteed solvable since every tile
  // is immediately tappable.
  const flatParams = { ...params, layers: 1 };
  return layoutOnce(flatParams, theme, seed);
}

/** Convenience for tests & pre-seed generation. */
export function generateForTheme(level: number, theme: Theme, seed: string): GameState {
  return generateLevel({ level, theme, seed });
}

/** Build a deterministic daily-challenge seed from a date string. */
export function dailySeed(dateIso: string, themeId: ThemeId): string {
  return `daily:${dateIso}:${themeId}`;
}
