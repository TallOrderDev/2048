import { TileData, Direction } from '../types';
import { WIN_VALUE } from '../constants/GameConfig';
import { Grid, createEmptyGrid, tilesToGrid, getEmptyCells } from './boardUtils';

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// Merge a line leftward. Works for any direction by pre-reversing/transposing.
function mergeLineLeft(
  line: (TileData | null)[],
  length: number
): { line: (TileData | null)[]; points: number } {
  const live: (TileData | null)[] = line.filter((t): t is TileData => t !== null);

  let points = 0;
  let i = 0;
  while (i < live.length - 1) {
    if (live[i]?.value === live[i + 1]?.value && live[i] !== null) {
      live[i] = { ...live[i]!, value: live[i]!.value * 2, isMerged: true };
      points += live[i]!.value;
      live.splice(i + 1, 1);
    }
    i++;
  }
  while (live.length < length) live.push(null);
  return { line: live, points };
}

export function moveBoard(
  tiles: TileData[],
  direction: Direction,
  rows: number,
  cols: number
): { tiles: TileData[]; points: number; moved: boolean } {
  const grid = tilesToGrid(tiles, rows, cols);
  const newGrid: Grid = createEmptyGrid(rows, cols);
  let totalPoints = 0;

  if (direction === 'left' || direction === 'right') {
    for (let r = 0; r < rows; r++) {
      let line = grid[r].slice();
      if (direction === 'right') line.reverse();
      const { line: merged, points } = mergeLineLeft(line, cols);
      totalPoints += points;
      newGrid[r] = direction === 'right' ? merged.reverse() : merged;
    }
  } else {
    // up / down: operate on each column
    for (let c = 0; c < cols; c++) {
      let line = Array.from({ length: rows }, (_, r) => grid[r][c]);
      if (direction === 'down') line.reverse();
      const { line: merged, points } = mergeLineLeft(line, rows);
      totalPoints += points;
      if (direction === 'down') merged.reverse();
      for (let r = 0; r < rows; r++) newGrid[r][c] = merged[r];
    }
  }

  let changed = false;
  outer: for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if ((grid[r][c]?.value ?? null) !== (newGrid[r][c]?.value ?? null)) {
        changed = true;
        break outer;
      }

  const finalTiles: TileData[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (newGrid[r][c]) finalTiles.push({ ...newGrid[r][c]!, row: r, col: c });

  return { tiles: finalTiles, points: totalPoints, moved: changed };
}

export function spawnTile(tiles: TileData[], rows: number, cols: number): TileData[] {
  const grid = tilesToGrid(tiles, rows, cols);
  const empty = getEmptyCells(grid, rows, cols);
  if (empty.length === 0) return tiles;

  const { row, col } = empty[Math.floor(Math.random() * empty.length)];
  const value = Math.random() < 0.9 ? 2 : 4;
  return [...tiles, { id: generateId(), value, row, col, isNew: true, isMerged: false }];
}

export function checkWin(tiles: TileData[]): boolean {
  return tiles.some((t) => t.value >= WIN_VALUE);
}

export function checkGameOver(tiles: TileData[], rows: number, cols: number): boolean {
  if (tiles.length < rows * cols) return false;

  const grid = tilesToGrid(tiles, rows, cols);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const v = grid[r][c]!.value;
      if (c + 1 < cols && grid[r][c + 1]?.value === v) return false;
      if (r + 1 < rows && grid[r + 1]?.[c]?.value === v) return false;
    }
  return true;
}

export function clearAnimationFlags(tiles: TileData[]): TileData[] {
  return tiles.map((t) => ({ ...t, isNew: false, isMerged: false }));
}

export function createInitialTiles(rows: number, cols: number): TileData[] {
  return spawnTile(spawnTile([], rows, cols), rows, cols);
}
