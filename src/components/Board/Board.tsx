import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useGame } from '../../context/GameContext';
import { computeLayout } from '../../constants/Layout';
import { BoardBackground } from './BoardBackground';
import { Tile } from '../Tile/Tile';

export function Board() {
  const { colors } = useTheme();
  const { gameState, boardRows, boardCols } = useGame();
  const layout = computeLayout(boardCols, boardRows);

  return (
    <View
      style={[
        styles.board,
        {
          width: layout.boardWidth,
          height: layout.boardHeight,
          backgroundColor: colors.boardBackground,
        },
      ]}
    >
      <BoardBackground />
      {gameState.tiles.map((tile) => (
        <Tile key={tile.id} tile={tile} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    borderRadius: 8,
    overflow: 'hidden',
  },
});
