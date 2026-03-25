import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { useNavigation } from 'expo-router';
import { GameScreen } from '../../src/screens/GameScreen';
import { GameMenuScreen } from '../../src/screens/GameMenuScreen';
import { useGame } from '../../src/context/GameContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function PlayTab() {
  const [view, setView] = useState<'menu' | 'game'>('menu');
  const [showAbandonModal, setShowAbandonModal] = useState(false);
  const [menuResetSignal, setMenuResetSignal] = useState(0);
  const navigation = useNavigation();
  const { gameState, boardRows, boardCols, startNewGame, addScore } = useGame();  // boardRows/boardCols used in handleAbandonConfirm
  const { colors } = useTheme();

  const isGameActive =
    gameState.phase === 'playing' ||
    gameState.phase === 'won' ||
    gameState.phase === 'won_continuing';

  useEffect(() => {
    const unsubscribe = navigation.addListener('tabPress' as any, (e: any) => {
      if (!navigation.isFocused()) return;
      if (view === 'game' && isGameActive) {
        e.preventDefault();
        setShowAbandonModal(true);
      } else if (view === 'game') {
        setView('menu');
      } else {
        e.preventDefault();
        setMenuResetSignal((s) => s + 1);
      }
    });
    return unsubscribe;
  }, [navigation, view, isGameActive]);

  const handleStartGame = useCallback((rows: number, cols: number) => {
    startNewGame(rows, cols);
    setView('game');
  }, [startNewGame]);

  const handleAbandonConfirm = useCallback(() => {
    setShowAbandonModal(false);
    if (gameState.score > 0 && gameState.tiles.some((t) => t.value >= 512)) {
      addScore(gameState.score, boardCols, boardRows);
    }
    startNewGame();
    setView('menu');
  }, [gameState, boardRows, boardCols, addScore, startNewGame]);

  return (
    <>
      {view === 'menu' ? (
        <GameMenuScreen onStartGame={handleStartGame} resetSignal={menuResetSignal} />
      ) : (
        <GameScreen onGoToMenu={() => { startNewGame(); setView('menu'); }} />
      )}

      <Modal transparent visible={showAbandonModal} animationType="fade">
        <View style={[styles.overlay, { backgroundColor: colors.modalOverlay }]}>
          <View style={[styles.card, { backgroundColor: colors.modalBackground }]}>
            <Text
              style={[styles.title, { color: colors.modalText }]}
              allowFontScaling={false}
            >
              Abandon Game?
            </Text>
            <Text
              style={[styles.subtitle, { color: colors.modalSubText }]}
              allowFontScaling={false}
            >
              Your current progress will be lost.
            </Text>
            <View style={styles.buttons}>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.buttonBackground }]}
                onPress={handleAbandonConfirm}
                accessibilityLabel="Abandon game"
                accessibilityRole="button"
              >
                <Text style={[styles.buttonText, { color: colors.buttonText }]}>
                  Abandon
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={() => setShowAbandonModal(false)}
                accessibilityLabel="Keep playing"
                accessibilityRole="button"
              >
                <Text style={[styles.buttonText, { color: colors.modalSubText }]}>
                  Keep Playing
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: 300,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  buttons: {
    width: '100%',
    gap: 10,
  },
  button: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#cdc1b4',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
