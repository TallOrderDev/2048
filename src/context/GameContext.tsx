import React, { createContext, useContext, useEffect, useRef } from 'react';
import { GameState, Direction, HighScore } from '../types';
import { useGameLogic } from '../hooks/useGameLogic';
import { useHighScores } from '../hooks/useHighScores';

interface GameContextValue {
  gameState: GameState;
  boardRows: number;
  boardCols: number;
  handleSwipe: (direction: Direction) => void;
  startNewGame: (rows?: number, cols?: number) => void;
  continueAfterWin: () => void;
  endGame: () => void;
  scores: HighScore[];
  addScore: (score: number, boardCols: number, boardRows: number) => Promise<void>;
  clearScores: () => Promise<void>;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const logic = useGameLogic();
  const highScores = useHighScores();
  const savedRef = useRef(false);

  useEffect(() => {
    if (logic.gameState.phase === 'game_over' && !savedRef.current) {
      savedRef.current = true;
      if (logic.gameState.score > 0) {
        highScores.addScore(logic.gameState.score, logic.boardCols, logic.boardRows);
      }
    }
    if (logic.gameState.phase === 'playing') {
      savedRef.current = false;
    }
  }, [logic.gameState.phase]);

  return (
    <GameContext.Provider
      value={{
        ...logic,
        scores: highScores.scores,
        addScore: highScores.addScore,
        clearScores: highScores.clearScores,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
