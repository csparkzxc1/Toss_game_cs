import type { ThemeId } from '@sammae/shared';
import type { LevelParams } from './types';

/**
 * Tunes difficulty per level range. Total tile count = emojiTypes * cardsPerEmoji.
 * Designed so the bot solver clears 70%+ at every level (verified by simulator).
 */
export function paramsForLevel(level: number, themeId: ThemeId): LevelParams {
  let emojiTypes: number;
  let layers: number;
  let cardsPerEmoji: number;
  let timeLimitMs: number;

  if (level <= 10) {
    emojiTypes = 6;
    layers = 1;
    cardsPerEmoji = 3;
    timeLimitMs = 5 * 60_000;
  } else if (level <= 30) {
    emojiTypes = 8;
    layers = 2;
    cardsPerEmoji = 3;
    timeLimitMs = 4 * 60_000;
  } else if (level <= 60) {
    emojiTypes = 10;
    layers = 3;
    cardsPerEmoji = 3;
    timeLimitMs = 3 * 60_000;
  } else if (level <= 100) {
    emojiTypes = 12;
    layers = 3;
    cardsPerEmoji = 3;
    timeLimitMs = 150_000;
  } else {
    emojiTypes = Math.min(18, 12 + Math.floor((level - 100) / 20));
    layers = 4;
    cardsPerEmoji = 3 + (level > 150 ? 3 : 0);
    timeLimitMs = 120_000;
  }

  // Bigger boards as level grows.
  const totalTiles = emojiTypes * cardsPerEmoji;
  const gridCols = Math.min(8, Math.max(5, Math.ceil(Math.sqrt(totalTiles / Math.max(1, layers)))));
  const gridRows = gridCols;

  return {
    level,
    themeId,
    emojiTypes,
    layers,
    gridCols,
    gridRows,
    cardsPerEmoji,
    timeLimitMs,
    handSize: 7,
  };
}
