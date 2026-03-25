import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HighScore, StoredHighScores } from '../types';
import { HIGH_SCORES_STORAGE_KEY } from '../constants/GameConfig';
import { generateId } from '../game/engine';

const EMPTY: StoredHighScores = { version: 1, scores: [] };

async function load(): Promise<HighScore[]> {
  try {
    const raw = await AsyncStorage.getItem(HIGH_SCORES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: StoredHighScores = JSON.parse(raw);
    return (parsed.scores ?? []).map((s: any) => ({
      id: s.id,
      score: s.score,
      date: s.date,
      boardCols: s.boardCols ?? s.boardSize ?? 4,
      boardRows: s.boardRows ?? s.boardSize ?? 4,
    }));
  } catch {
    return [];
  }
}

async function save(scores: HighScore[]): Promise<void> {
  const data: StoredHighScores = { version: 1, scores };
  await AsyncStorage.setItem(HIGH_SCORES_STORAGE_KEY, JSON.stringify(data));
}

export function useHighScores() {
  const [scores, setScores] = useState<HighScore[]>([]);

  useEffect(() => {
    load().then(setScores);
  }, []);

  const addScore = useCallback(async (score: number, boardCols: number, boardRows: number) => {
    const entry: HighScore = {
      id: generateId(),
      score,
      date: new Date().toISOString(),
      boardCols,
      boardRows,
    };
    const updated = [...scores, entry];
    setScores(updated);
    await save(updated);
  }, [scores]);

  const clearScores = useCallback(async () => {
    setScores([]);
    await AsyncStorage.removeItem(HIGH_SCORES_STORAGE_KEY);
  }, []);

  return { scores, addScore, clearScores };
}
