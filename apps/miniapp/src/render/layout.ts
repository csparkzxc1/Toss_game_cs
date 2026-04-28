import type { Tile } from '@sammae/game-core';
import { TILE_GAP, TILE_SIZE } from '../design/tokens';

export type BoardGeometry = {
  cols: number;
  rows: number;
  width: number;
  height: number;
};

export function geometryFor(tiles: Tile[]): BoardGeometry {
  let maxCol = 0;
  let maxRow = 0;
  for (const t of tiles) {
    if (t.pos.col > maxCol) maxCol = t.pos.col;
    if (t.pos.row > maxRow) maxRow = t.pos.row;
  }
  const cols = maxCol + 1;
  const rows = maxRow + 1;
  return {
    cols,
    rows,
    width: cols * TILE_SIZE + (cols - 1) * TILE_GAP,
    height: rows * TILE_SIZE + (rows - 1) * TILE_GAP,
  };
}

/** Pixel offset for a tile's (col,row,layer) within the board container. */
export function placeTile(tile: Tile): { x: number; y: number; z: number } {
  const baseX = tile.pos.col * (TILE_SIZE + TILE_GAP);
  const baseY = tile.pos.row * (TILE_SIZE + TILE_GAP);
  // Each layer offsets by 6px up-and-left so stacks read clearly.
  const offset = tile.pos.layer * 6;
  return { x: baseX - offset, y: baseY - offset, z: tile.pos.layer };
}

/** Pixel offset for a tile occupying slot `i` of the hand (centred row). */
export function placeHandSlot(i: number, slotsTotal: number, containerWidth: number): { x: number; y: number } {
  const total = slotsTotal * TILE_SIZE + (slotsTotal - 1) * TILE_GAP;
  const startX = (containerWidth - total) / 2;
  return { x: startX + i * (TILE_SIZE + TILE_GAP), y: 0 };
}
