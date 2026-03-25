import React, { useMemo } from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useTheme } from '../context/ThemeContext';
import { useGame } from '../context/GameContext';
import { useSwipeGesture } from '../hooks/useSwipeGesture';
import { GameHeader } from '../components/GameHeader';
import { Board } from '../components/Board/Board';
import { WinModal } from '../components/WinModal';
import { GameOverModal } from '../components/GameOverModal';

export function GameScreen({ onGoToMenu }: { onGoToMenu?: () => void }) {
  const { colors } = useTheme();
  const { scores, handleSwipe } = useGame();
  const gesture = useSwipeGesture(handleSwipe);

  const bestScore = useMemo(
    () => (scores.length > 0 ? scores[0].score : 0),
    [scores]
  );

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
    >
      <GestureDetector gesture={gesture}>
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          <GameHeader bestScore={bestScore} />
          <Board />
        </View>
      </GestureDetector>
      <WinModal />
      <GameOverModal onGoToMenu={onGoToMenu} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
});
