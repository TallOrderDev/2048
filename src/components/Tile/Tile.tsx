import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { TileData } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { useGame } from '../../context/GameContext';
import { getTileColors } from './TileColors';
import { computeLayout, tilePixelPosition } from '../../constants/Layout';
import {
  SLIDE_DURATION_MS,
  SPAWN_DELAY_MS,
  SPAWN_DURATION_MS,
  MERGE_SPRING_CONFIG,
} from '../../constants/GameConfig';

interface TileProps {
  tile: TileData;
}

export function Tile({ tile }: TileProps) {
  const { colors } = useTheme();
  const { boardRows, boardCols } = useGame();
  const layout = computeLayout(boardCols, boardRows);
  const tileColors = getTileColors(tile.value, colors.tiles);

  const x = useSharedValue(tilePixelPosition(tile.col, layout));
  const y = useSharedValue(tilePixelPosition(tile.row, layout));
  const scale = useSharedValue(tile.isNew ? 0.5 : 1);
  const opacity = useSharedValue(tile.isNew ? 0 : 1);

  useEffect(() => {
    x.value = withTiming(tilePixelPosition(tile.col, layout), {
      duration: SLIDE_DURATION_MS,
      easing: Easing.out(Easing.cubic),
    });
    y.value = withTiming(tilePixelPosition(tile.row, layout), {
      duration: SLIDE_DURATION_MS,
      easing: Easing.out(Easing.cubic),
    });
  }, [tile.row, tile.col]);

  useEffect(() => {
    if (tile.isMerged) {
      scale.value = withSequence(
        withSpring(1.15, MERGE_SPRING_CONFIG),
        withSpring(1.0, { stiffness: 300, damping: 15 })
      );
    }
  }, [tile.isMerged]);

  useEffect(() => {
    if (tile.isNew) {
      opacity.value = withDelay(SPAWN_DELAY_MS, withTiming(1, { duration: SPAWN_DURATION_MS }));
      scale.value = withDelay(
        SPAWN_DELAY_MS,
        withSpring(1.0, { stiffness: 250, damping: 12 })
      );
    }
  }, [tile.isNew]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  const fontSize = tile.value >= 1000 ? 20 : tile.value >= 100 ? 24 : 28;

  return (
    <Animated.View
      style={[
        styles.tile,
        {
          width: layout.tileSize,
          height: layout.tileSize,
          backgroundColor: tileColors.background,
        },
        animatedStyle,
      ]}
    >
      <Text
        style={[styles.text, { color: tileColors.text, fontSize }]}
        allowFontScaling={false}
      >
        {tile.value}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: {
    position: 'absolute',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '800',
  },
});
