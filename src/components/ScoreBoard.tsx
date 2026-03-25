import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { useGame } from '../context/GameContext';

function ScoreCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  const { colors } = useTheme();
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withSequence(
      withTiming(1.2, { duration: 80 }),
      withTiming(1.0, { duration: 120 })
    );
  }, [value]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.scoreCardBackground },
      ]}
    >
      <Animated.Text
        style={[styles.label, { color: colors.scoreCardLabel }]}
        allowFontScaling={false}
      >
        {label}
      </Animated.Text>
      <Animated.Text
        style={[styles.value, { color: colors.scoreCardText }, animatedStyle]}
        allowFontScaling={false}
      >
        {value.toLocaleString()}
      </Animated.Text>
    </View>
  );
}

export function ScoreBoard({ bestScore }: { bestScore: number }) {
  const { gameState } = useGame();

  return (
    <View style={styles.row}>
      <ScoreCard label="SCORE" value={gameState.score} />
      <ScoreCard label="BEST" value={bestScore} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  card: {
    minWidth: 80,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
  },
});
