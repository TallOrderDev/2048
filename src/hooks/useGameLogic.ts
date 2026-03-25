import { useState, useCallback, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { GameState, Direction, GamePhase } from '../types';
import {
  moveBoard,
  spawnTile,
  checkWin,
  checkGameOver,
  clearAnimationFlags,
  createInitialTiles,
} from '../game/engine';
import { SLIDE_DURATION_MS } from '../constants/GameConfig';

function initialState(rows: number, cols: number): GameState {
  return {
    tiles: createInitialTiles(rows, cols),
    score: 0,
    phase: 'playing',
  };
}

export function useGameLogic() {
  const [boardRows, setBoardRows] = useState(4);
  const [boardCols, setBoardCols] = useState(4);
  const dimsRef = useRef({ rows: 4, cols: 4 });
  const [gameState, setGameState] = useState<GameState>(() => initialState(4, 4));
  const clearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSwipe = useCallback((direction: Direction) => {
    setGameState((prev) => {
      if (prev.phase === 'game_over') return prev;

      const { rows, cols } = dimsRef.current;
      const { tiles, points, moved } = moveBoard(prev.tiles, direction, rows, cols);
      if (!moved) return prev;

      const withSpawn = spawnTile(tiles, rows, cols);
      const merged = tiles.some((t) => t.isMerged);

      let newPhase: GamePhase = prev.phase;
      if (prev.phase === 'playing' && checkWin(withSpawn)) {
        newPhase = 'won';
      } else if (checkGameOver(withSpawn, rows, cols)) {
        newPhase = 'game_over';
      }

      if (merged) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      return { tiles: withSpawn, score: prev.score + points, phase: newPhase };
    });

    if (clearTimer.current) clearTimeout(clearTimer.current);
    clearTimer.current = setTimeout(() => {
      setGameState((prev) => ({ ...prev, tiles: clearAnimationFlags(prev.tiles) }));
    }, SLIDE_DURATION_MS);
  }, []);

  const startNewGame = useCallback((rows: number = 4, cols: number = rows) => {
    if (clearTimer.current) clearTimeout(clearTimer.current);
    setBoardRows(rows);
    setBoardCols(cols);
    dimsRef.current = { rows, cols };
    setGameState(initialState(rows, cols));
  }, []);

  const continueAfterWin = useCallback(() => {
    setGameState((prev) => ({ ...prev, phase: 'won_continuing' }));
  }, []);

  const endGame = useCallback(() => {
    setGameState((prev) => ({ ...prev, phase: 'game_over' }));
  }, []);

  return { gameState, boardRows, boardCols, handleSwipe, startNewGame, continueAfterWin, endGame };
}
