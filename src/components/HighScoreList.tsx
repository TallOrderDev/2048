import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { HighScore } from '../types';
import { boardSizeLabel } from '../utils/boardLabel';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function HighScoreList({ scores }: { scores: HighScore[] }) {
  const { colors } = useTheme();

  if (scores.length === 0) {
    return (
      <Text style={[styles.empty, { color: colors.modalSubText }]}>
        No scores yet. Play a game!
      </Text>
    );
  }

  return (
    <View style={styles.list}>
      {scores.map((entry, index) => (
        <View
          key={entry.id}
          style={[
            styles.row,
            { borderBottomColor: colors.tabBarBorder },
            index === scores.length - 1 && styles.lastRow,
          ]}
        >
          <Text
            style={[styles.rank, { color: colors.scoreCardLabel }]}
            allowFontScaling={false}
          >
            #{index + 1}
          </Text>
          <View style={styles.scoreCol}>
            <Text
              style={[styles.score, { color: colors.headerText }]}
              allowFontScaling={false}
            >
              {entry.score.toLocaleString()}
            </Text>
            <Text
              style={[styles.boardSize, { color: colors.scoreCardLabel }]}
              allowFontScaling={false}
            >
              {boardSizeLabel(entry.boardCols, entry.boardRows)}
            </Text>
          </View>
          <Text
            style={[styles.date, { color: colors.scoreCardLabel }]}
            allowFontScaling={false}
          >
            {formatDate(entry.date)}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  rank: {
    width: 36,
    fontSize: 15,
    fontWeight: '600',
  },
  scoreCol: {
    flex: 1,
    gap: 2,
  },
  score: {
    fontSize: 22,
    fontWeight: '800',
  },
  boardSize: {
    fontSize: 12,
    fontWeight: '500',
  },
  date: {
    fontSize: 14,
    fontWeight: '500',
  },
  empty: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 40,
  },
});
