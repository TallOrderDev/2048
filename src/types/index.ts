export type Direction = 'up' | 'down' | 'left' | 'right';

export type GamePhase = 'playing' | 'won' | 'won_continuing' | 'game_over';

export interface TileData {
  id: string;
  value: number;
  row: number;
  col: number;
  isNew: boolean;
  isMerged: boolean;
}

export interface GameState {
  tiles: TileData[];
  score: number;
  phase: GamePhase;
}

export interface HighScore {
  id: string;
  score: number;
  date: string; // ISO 8601
  boardCols: number;
  boardRows: number;
}

export interface StoredHighScores {
  version: 1;
  scores: HighScore[];
}

export interface ColorTokens {
  background: string;
  boardBackground: string;
  cellBackground: string;
  tiles: Record<number | 'super', { background: string; text: string }>;
  headerText: string;
  scoreCardBackground: string;
  scoreCardText: string;
  scoreCardLabel: string;
  buttonBackground: string;
  buttonText: string;
  modalOverlay: string;
  modalBackground: string;
  modalText: string;
  modalSubText: string;
  tabBarBackground: string;
  tabBarActiveTint: string;
  tabBarInactiveTint: string;
  tabBarBorder: string;
}

export interface Theme {
  colors: ColorTokens;
  isDark: boolean;
}
