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
import { useTheme } from '../context/ThemeContext';
import { useGame } from '../context/GameContext';
import { MODAL_SPRING_CONFIG } from '../constants/GameConfig';

export function WinModal() {
  const { colors } = useTheme();
  const { gameState, continueAfterWin, endGame } = useGame();

  const visible = gameState.phase === 'won';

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
          <Text style={[styles.emoji]}>🎉</Text>
          <Text
            style={[styles.title, { color: colors.modalText }]}
            allowFontScaling={false}
          >
            You reached 2048!
          </Text>
          <Text
            style={[styles.subtitle, { color: colors.modalSubText }]}
            allowFontScaling={false}
          >
            Keep going for a higher score, or end here.
          </Text>
          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: colors.buttonBackground }]}
              onPress={continueAfterWin}
              accessibilityLabel="Keep playing"
              accessibilityRole="button"
            >
              <Text style={[styles.buttonText, { color: colors.buttonText }]}>
                Keep Going
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={endGame}
              accessibilityLabel="End game"
              accessibilityRole="button"
            >
              <Text style={[styles.buttonText, { color: colors.modalSubText }]}>
                End Game
              </Text>
            </TouchableOpacity>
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
  emoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 26,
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
