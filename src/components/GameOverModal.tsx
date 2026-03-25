import React, { useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Modal,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useGame } from '../context/GameContext';
import { MODAL_SPRING_CONFIG } from '../constants/GameConfig';

interface Props {
  onGoToMenu?: () => void;
}

export function GameOverModal({ onGoToMenu }: Props) {
  const { colors } = useTheme();
  const { gameState, startNewGame } = useGame();

  const visible = gameState.phase === 'game_over';

  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      scale.value = withSpring(1.0, MODAL_SPRING_CONFIG);
      opacity.value = withTiming(1, { duration: 150 });
    } else {
      scale.value = 0.8;
      opacity.value = 0;
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Modal transparent visible={visible} animationType="none">
      <View style={[styles.overlay, { backgroundColor: colors.modalOverlay }]}>
        <Animated.View
          style={[
            styles.card,
            { backgroundColor: colors.modalBackground },
            animatedStyle,
          ]}
        >
          <Text style={styles.emoji}>😔</Text>
          <Text
            style={[styles.title, { color: colors.modalText }]}
            allowFontScaling={false}
          >
            Game Over
          </Text>
          <Text
            style={[styles.score, { color: colors.modalSubText }]}
            allowFontScaling={false}
          >
            Score: {gameState.score.toLocaleString()}
          </Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: colors.buttonBackground }]}
              onPress={() => startNewGame()}
              accessibilityLabel="Try again"
              accessibilityRole="button"
            >
              <Text style={[styles.buttonText, { color: colors.buttonText }]}>
                Try Again
              </Text>
            </TouchableOpacity>
            {onGoToMenu && (
              <TouchableOpacity
                style={[styles.homeButton, { backgroundColor: colors.buttonBackground }]}
                onPress={onGoToMenu}
                accessibilityLabel="Go to menu"
                accessibilityRole="button"
              >
                <Ionicons name="home-outline" size={22} color={colors.buttonText} />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: 280,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  emoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  score: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 28,
  },
  buttonRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  homeButton: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
