import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Animated,
  Modal,
} from 'react-native';
import AnimatedRN, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { MODAL_SPRING_CONFIG } from '../constants/GameConfig';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useGame } from '../context/GameContext';
import { HighScoreList } from '../components/HighScoreList';
import { ColorTokens } from '../types';
import { sizeKeyLabel, scoreFilterKey } from '../utils/boardLabel';

type SortType = 'score' | 'date';

const ALL_SIZE_KEYS = ['3x3', '4x4', '5x5', '6x6', '3x5'];

function SizeFilter({
  sizes,
  active,
  onToggle,
  colors,
}: {
  sizes: string[];
  active: Set<string>;
  onToggle: (key: string) => void;
  colors: ColorTokens;
}) {
  if (sizes.length === 0) return null;
  return (
    <View style={filterStyles.row}>
      {sizes.map((key) => {
        const on = active.has(key);
        const label = sizeKeyLabel(key);
        return (
          <TouchableOpacity
            key={key}
            style={[
              filterStyles.pill,
              { borderColor: colors.buttonBackground },
              on && { backgroundColor: colors.buttonBackground },
            ]}
            onPress={() => onToggle(key)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
          >
            <Text
              style={[
                filterStyles.pillText,
                { color: on ? colors.buttonText : colors.buttonBackground },
              ]}
              allowFontScaling={false}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function SortToggle({
  value,
  onChange,
  colors,
}: {
  value: SortType;
  onChange: (v: SortType) => void;
  colors: ColorTokens;
}) {
  const animValue = useRef(new Animated.Value(value === 'date' ? 1 : 0)).current;

  const toggle = (type: SortType) => {
    if (type === value) return;
    onChange(type);
    Animated.spring(animValue, {
      toValue: type === 'date' ? 1 : 0,
      useNativeDriver: false,
      stiffness: 300,
      damping: 25,
    }).start();
  };

  const thumbLeft = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '50%'],
  });

  return (
    <View style={[toggleStyles.track, { backgroundColor: colors.boardBackground }]}>
      <Animated.View
        style={[toggleStyles.thumb, { left: thumbLeft, backgroundColor: colors.buttonBackground }]}
      />
      <TouchableOpacity style={toggleStyles.option} onPress={() => toggle('score')}>
        <Text
          style={[toggleStyles.label, { color: value === 'score' ? colors.buttonText : colors.scoreCardLabel }]}
          allowFontScaling={false}
        >
          Score
        </Text>
      </TouchableOpacity>
      <TouchableOpacity style={toggleStyles.option} onPress={() => toggle('date')}>
        <Text
          style={[toggleStyles.label, { color: value === 'date' ? colors.buttonText : colors.scoreCardLabel }]}
          allowFontScaling={false}
        >
          Date
        </Text>
      </TouchableOpacity>
    </View>
  );
}

function ConfirmClearModal({
  visible,
  onConfirm,
  onCancel,
  colors,
}: {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  colors: ColorTokens;
}) {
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
      <View style={[modalStyles.overlay, { backgroundColor: colors.modalOverlay }]}>
        <AnimatedRN.View
          style={[modalStyles.card, { backgroundColor: colors.modalBackground }, animatedStyle]}
        >
          <Text style={[modalStyles.title, { color: colors.modalText }]} allowFontScaling={false}>
            Clear all scores?
          </Text>
          <Text style={[modalStyles.subtitle, { color: colors.modalSubText }]} allowFontScaling={false}>
            This cannot be undone.
          </Text>
          <TouchableOpacity
            style={[modalStyles.button, { backgroundColor: colors.buttonBackground }]}
            onPress={onConfirm}
            accessibilityRole="button"
          >
            <Text style={[modalStyles.buttonText, { color: colors.buttonText }]} allowFontScaling={false}>
              Clear
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={modalStyles.cancelButton}
            onPress={onCancel}
            accessibilityRole="button"
          >
            <Text style={[modalStyles.cancelText, { color: colors.modalSubText }]} allowFontScaling={false}>
              Cancel
            </Text>
          </TouchableOpacity>
        </AnimatedRN.View>
      </View>
    </Modal>
  );
}

export function HighScoresScreen() {
  const { colors } = useTheme();
  const { scores, clearScores } = useGame();
  const [sortBy, setSortBy] = useState<SortType>('score');
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set(ALL_SIZE_KEYS));

  const sizeKey = (s: { boardCols: number; boardRows: number }) =>
    scoreFilterKey(s.boardCols, s.boardRows);

  const toggleFilter = (key: string) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const sortedScores = useMemo(() => {
    const filtered = scores.filter((s) => activeFilters.has(sizeKey(s)));
    if (sortBy === 'score') {
      return [...filtered].sort((a, b) => b.score - a.score);
    }
    return [...filtered].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [scores, sortBy, activeFilters]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleRow}>
          <Text
            style={[styles.title, { color: colors.headerText }]}
            allowFontScaling={false}
          >
            Best Scores
          </Text>
          {scores.length > 0 && (
            <TouchableOpacity
              onPress={() => setConfirmVisible(true)}
              style={styles.clearIcon}
              accessibilityLabel="Clear all scores"
              accessibilityRole="button"
            >
              <Ionicons name="trash-outline" size={22} color={colors.modalSubText} />
            </TouchableOpacity>
          )}
        </View>
        <Text
          style={[styles.subtitle, { color: colors.modalSubText }]}
          allowFontScaling={false}
        >
          {scores.length} {scores.length === 1 ? 'game' : 'games'}
        </Text>

        {scores.length > 0 && (
          <SortToggle value={sortBy} onChange={setSortBy} colors={colors} />
        )}
        <SizeFilter
          sizes={ALL_SIZE_KEYS}
          active={activeFilters}
          onToggle={toggleFilter}
          colors={colors}
        />

        <View style={[styles.card, { backgroundColor: colors.boardBackground }]}>
          <HighScoreList scores={sortedScores} />
        </View>

      </ScrollView>

      <ConfirmClearModal
        visible={confirmVisible}
        onConfirm={() => { setConfirmVisible(false); clearScores(); }}
        onCancel={() => setConfirmVisible(false)}
        colors={colors}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 32,
    alignItems: 'center',
  },
  titleRow: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 34,
    fontWeight: '900',
  },
  clearIcon: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 20,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    width: '100%',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginTop: 16,
  },
});

const modalStyles = StyleSheet.create({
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
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 28,
  },
  button: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    paddingVertical: 8,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '500',
  },
});

const filterStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    width: '100%',
    marginTop: 12,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '700',
  },
});

const toggleStyles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderRadius: 10,
    overflow: 'hidden',
    height: 40,
    width: '100%',
    position: 'relative',
  },
  thumb: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '50%',
    borderRadius: 10,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
});
