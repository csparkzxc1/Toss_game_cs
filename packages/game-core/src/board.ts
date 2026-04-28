import type { Tile, TilePosition } from './types';

/**
 * A tile is "tappable" iff:
 *  1) it is in the topmost layer at its (col,row)
 *  2) the four direct neighbours (n/s/e/w) on the SAME layer have no tiles
 *     blocking it. We use Cattea's relaxed rule: a tile is blocked only if
 *     a tile sits in the same (col,row) on a HIGHER layer.
 *
 * This keeps the rule cheap (O(N)) and the puzzles fair.
 */
export function isTappable(tile: Tile, all: Tile[]): boolean {
  if (tile.state !== 'board') return false;
  for (const other of all) {
    if (other === tile) continue;
    if (other.state !== 'board') continue;
    if (
      other.pos.col === tile.pos.col &&
      other.pos.row === tile.pos.row &&
      other.pos.layer > tile.pos.layer
    ) {
      return false;
    }
  }
  return true;
}

export function tilesAt(all: Tile[], pos: Pick<TilePosition, 'col' | 'row'>): Tile[] {
  return all.filter(
    (t) => t.state === 'board' && t.pos.col === pos.col && t.pos.row === pos.row,
  );
}

export function topLayerAt(
  all: Tile[],
  pos: Pick<TilePosition, 'col' | 'row'>,
): Tile | undefined {
  let top: Tile | undefined;
  for (const t of all) {
    if (t.state !== 'board') continue;
    if (t.pos.col !== pos.col || t.pos.row !== pos.row) continue;
    if (!top || t.pos.layer > top.pos.layer) top = t;
  }
  return top;
}

export function tappableTiles(all: Tile[]): Tile[] {
  // Group by (col,row) and pick the topmost board tile in each cell.
  const byCell = new Map<string, Tile>();
  for (const t of all) {
    if (t.state !== 'board') continue;
    const key = `${t.pos.col},${t.pos.row}`;
    const cur = byCell.get(key);
    if (!cur || t.pos.layer > cur.pos.layer) byCell.set(key, t);
  }
  return Array.from(byCell.values());
}
