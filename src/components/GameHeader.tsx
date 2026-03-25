import React, { useState } from 'react';
import { View, TouchableOpacity, Text, Modal, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useGame } from '../context/GameContext';
import { ScoreBoard } from './ScoreBoard';

export function GameHeader({ bestScore }: { bestScore: number }) {
  const { colors } = useTheme();
  const { gameState, boardRows, boardCols, startNewGame, addScore } = useGame();
  const [showConfirm, setShowConfirm] = useState(false);

  const isGameActive =
    gameState.phase === 'playing' || gameState.phase === 'won_continuing';

  const handleNewGamePress = () => {
    if (isGameActive) {
      setShowConfirm(true);
    } else {
      startNewGame();
    }
  };

  return (
    <>
      <View style={styles.container}>
        <Text
          style={[styles.title, { color: colors.headerText }]}
          allowFontScaling={false}
        >
          2048
        </Text>
        <View style={styles.right}>
          <ScoreBoard bestScore={bestScore} />
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.buttonBackground }]}
            onPress={handleNewGamePress}
            accessibilityLabel="New game"
            accessibilityRole="button"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text
              style={[styles.buttonText, { color: colors.buttonText }]}
              allowFontScaling={false}
            >
              New Game
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <Modal transparent visible={showConfirm} animationType="fade">
        <View style={[styles.overlay, { backgroundColor: colors.modalOverlay }]}>
          <View style={[styles.card, { backgroundColor: colors.modalBackground }]}>
            <Text
              style={[styles.modalTitle, { color: colors.modalText }]}
              allowFontScaling={false}
            >
              New Game?
            </Text>
            <Text
              style={[styles.modalSubtitle, { color: colors.modalSubText }]}
              allowFontScaling={false}
            >
              Your current progress will be lost.
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.buttonBackground }]}
                onPress={() => {
                  setShowConfirm(false);
                  if (gameState.score > 0 && gameState.tiles.some((t) => t.value >= 512)) {
                    addScore(gameState.score, boardCols, boardRows);
                  }
                  startNewGame();
                }}
                accessibilityLabel="Start new game"
                accessibilityRole="button"
              >
                <Text style={[styles.modalButtonText, { color: colors.buttonText }]}>
                  New Game
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.secondaryButton]}
                onPress={() => setShowConfirm(false)}
                accessibilityLabel="Cancel"
                accessibilityRole="button"
              >
                <Text style={[styles.modalButtonText, { color: colors.modalSubText }]}>
                  Cancel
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
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    width: '100%',
    marginBottom: 16,
  },
  title: {
    fontSize: 52,
    fontWeight: '900',
    lineHeight: 56,
  },
  right: {
    alignItems: 'flex-end',
    gap: 8,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    minWidth: 96,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '700',
  },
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
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  modalButtons: {
    width: '100%',
    gap: 10,
  },
  modalButton: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#cdc1b4',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
