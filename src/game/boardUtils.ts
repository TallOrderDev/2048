import { TileData } from '../types';

export type Grid = (TileData | null)[][];

export function createEmptyGrid(rows: number, cols: number): Grid {
  return Array.from({ length: rows }, () => Array(cols).fill(null));
}

export function tilesToGrid(tiles: TileData[], rows: number, cols: number): Grid {
  const grid = createEmptyGrid(rows, cols);
  for (const tile of tiles) {
    grid[tile.row][tile.col] = tile;
  }
  return grid;
}

export function getEmptyCells(
  grid: Grid,
  rows: number,
  cols: number
): { row: number; col: number }[] {
  const cells: { row: number; col: number }[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (grid[r][c] === null) cells.push({ row: r, col: c });
  return cells;
}
