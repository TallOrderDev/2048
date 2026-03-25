import { Dimensions } from 'react-native';

const BOARD_PADDING = 12;
const TILE_GAP = 8;
const MAX_BOARD_WIDTH = 420;

export interface BoardLayout {
  boardWidth: number;
  boardHeight: number;
  tileSize: number;
  boardPadding: number;
  tileGap: number;
}

export function computeLayout(cols: number, rows: number): BoardLayout {
  const { width, height } = Dimensions.get('window');

  const maxByWidth = Math.min(width - 32, MAX_BOARD_WIDTH);
  const tileSizeByWidth =
    (maxByWidth - BOARD_PADDING * 2 - TILE_GAP * (cols - 1)) / cols;

  // Reserve ~240px for header, tab bar, safe areas
  const tileSizeByHeight =
    (height - 240 - BOARD_PADDING * 2 - TILE_GAP * (rows - 1)) / rows;

  const tileSize = Math.min(tileSizeByWidth, tileSizeByHeight);
  const boardWidth = BOARD_PADDING * 2 + TILE_GAP * (cols - 1) + tileSize * cols;
  const boardHeight = BOARD_PADDING * 2 + TILE_GAP * (rows - 1) + tileSize * rows;

  return { boardWidth, boardHeight, tileSize, boardPadding: BOARD_PADDING, tileGap: TILE_GAP };
}

export function tilePixelPosition(index: number, layout: BoardLayout): number {
  return layout.boardPadding + index * (layout.tileSize + layout.tileGap);
}

// Default 4×4 layout for legacy usage
export const Layout = computeLayout(4, 4);
