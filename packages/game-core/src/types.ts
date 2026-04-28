import type { ThemeId } from '@sammae/shared';

export type TilePosition = {
  col: number;
  row: number;
  layer: number;
};

export type TileState = 'board' | 'hand' | 'matched' | 'removed';

export type Tile = {
  id: string;
  emoji: string;
  bgColor: string;
  pos: TilePosition;
  state: TileState;
};

export type GameStatus = 'playing' | 'cleared' | 'over';

export type GameState = {
  level: number;
  themeId: ThemeId;
  seed: string;
  tiles: Tile[];
  hand: (Tile | null)[];
  handCapacity: number;
  baseHandCapacity: number;
  score: number;
  startedAt: number;
  elapsedMs: number;
  timeLimitMs: number;
  status: GameStatus;
  history: HistoryEntry[];
  powerupsUsed: number;
  reviveUsed: boolean;
  matchedCount: number;
  totalTiles: number;
};

export type HistoryEntry = {
  hand: (Tile | null)[];
  tilesById: Record<string, { state: TileState; pos: TilePosition }>;
  handCapacity: number;
  matchedCount: number;
};

export type LevelParams = {
  level: number;
  themeId: ThemeId;
  emojiTypes: number;
  layers: number;
  gridCols: number;
  gridRows: number;
  cardsPerEmoji: number; // multiple of 3
  timeLimitMs: number;
  handSize: number;
};

export type ThemeTile = {
  emoji: string;
  bgColor: string;
  label: string;
};

export type Theme = {
  id: ThemeId;
  name: string;
  unlockType: 'free' | 'level' | 'premium';
  unlockValue?: number;
  palette: { primary: string; secondary: string; bg: string };
  tiles: ThemeTile[];
};

export type Action =
  | { type: 'TAP_TILE'; tileId: string }
  | { type: 'TICK'; deltaMs: number }
  | { type: 'USE_POWERUP_UNDO' }
  | { type: 'USE_POWERUP_DRAW' }
  | { type: 'USE_POWERUP_SHUFFLE' }
  | { type: 'USE_POWERUP_PLUS_TWO' }
  | { type: 'REVIVE' };
