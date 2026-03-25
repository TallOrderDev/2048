import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useGame } from '../../context/GameContext';
import { computeLayout } from '../../constants/Layout';

export function BoardBackground() {
  const { colors } = useTheme();
  const { boardRows, boardCols } = useGame();
  const layout = computeLayout(boardCols, boardRows);

  const cells = Array.from({ length: boardRows * boardCols });

  return (
    <View style={[styles.grid, { gap: layout.tileGap, padding: layout.boardPadding }]}>
      {cells.map((_, i) => (
        <View
          key={i}
          style={{
            width: layout.tileSize,
            height: layout.tileSize,
            backgroundColor: colors.cellBackground,
            borderRadius: 6,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
