import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  ScrollView,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import { getTileColors } from "../components/Tile/TileColors";
import { ColorTokens } from "../types";

const SCREEN_WIDTH = Dimensions.get("window").width;
const PREVIEW_BOARD_SIZE = SCREEN_WIDTH * 0.72;
const PREVIEW_PADDING = 10;
const PREVIEW_GAP = 6;

function previewDimensions(rows: number, cols: number) {
  const fromCols = (PREVIEW_BOARD_SIZE - PREVIEW_PADDING * 2 - PREVIEW_GAP * (cols - 1)) / cols;
  const fromRows = (PREVIEW_BOARD_SIZE - PREVIEW_PADDING * 2 - PREVIEW_GAP * (rows - 1)) / rows;
  const tileSize = Math.min(fromCols, fromRows);
  const boardWidth = PREVIEW_PADDING * 2 + PREVIEW_GAP * (cols - 1) + tileSize * cols;
  const boardHeight = PREVIEW_PADDING * 2 + PREVIEW_GAP * (rows - 1) + tileSize * rows;
  return { tileSize, boardWidth, boardHeight };
}

const BOARD_OPTIONS: {
  rows: number;
  cols: number;
  label?: string;
  grid: (number | null)[][];
}[] = [
  {
    rows: 3, cols: 3,
    grid: [
      [null, null, null],
      [4, null, 2],
      [32, 16, null],
    ],
  },
  {
    rows: 4, cols: 4,
    label: '4×4 Classic',
    grid: [
      [4, 2, null, null],
      [8, 4, 2, null],
      [2, 8, 8, 2],
      [64, 2, 16, 8],
    ],
  },
  {
    rows: 5, cols: 5,
    grid: [
      [null, null, null, null, null],
      [null, null, null, null, null],
      [2, null, null, 4, null],
      [4, 2, 16, 4, null],
      [4, 64, 16, 8, 16],
    ],
  },
  {
    rows: 6, cols: 6,
    grid: [
      [null, 2, 16, 64, 4, 2],
      [2, null, 16, 64, 16, 8],
      [null, null, 2, 32, 256, 512],
      [null, null, 2, 4, 8, 64],
      [null, null, null, null, 2, 4],
      [null, null, null, null, null, null],
    ],
  },
  {
    rows: 5, cols: 3,
    label: 'Custom',
    grid: [
      [null, null, null],
      [null, 2,    null],
      [null, null, null],
      [4,    null, 8   ],
      [16,   32,   4   ],
    ],
  },
];

const DEFAULT_INDEX = 1; // 4×4
const CUSTOM_INDEX = BOARD_OPTIONS.findIndex((o) => o.label === 'Custom');

const VALUES = [3, 4, 5, 6];

function CycleNumber({
  label,
  value,
  onChange,
  colors,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  colors: ColorTokens;
}) {
  const idx = VALUES.indexOf(value);
  const prev = () => onChange(VALUES[(idx - 1 + VALUES.length) % VALUES.length]);
  const next = () => onChange(VALUES[(idx + 1) % VALUES.length]);

  return (
    <View style={cycleStyles.container}>
      <TouchableOpacity onPress={next} hitSlop={{ top: 8, bottom: 8, left: 16, right: 16 }}>
        <Ionicons name="chevron-up" size={20} color={colors.modalSubText} />
      </TouchableOpacity>
      <TouchableOpacity onPress={next} activeOpacity={0.7}>
        <Text style={[cycleStyles.number, { color: colors.modalText }]} allowFontScaling={false}>
          {value}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={prev} hitSlop={{ top: 8, bottom: 8, left: 16, right: 16 }}>
        <Ionicons name="chevron-down" size={20} color={colors.modalSubText} />
      </TouchableOpacity>
      <Text style={[cycleStyles.label, { color: colors.modalSubText }]} allowFontScaling={false}>
        {label}
      </Text>
    </View>
  );
}

function CustomSizeModal({
  visible,
  onConfirm,
  onCancel,
  colors,
}: {
  visible: boolean;
  onConfirm: (rows: number, cols: number) => void;
  onCancel: () => void;
  colors: ColorTokens;
}) {
  const [cols, setCols] = useState(3);
  const [rows, setRows] = useState(5);

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={customModalStyles.overlay}>
        <View style={[customModalStyles.card, { backgroundColor: colors.modalBackground }]}>
          <Text style={[customModalStyles.title, { color: colors.modalText }]} allowFontScaling={false}>
            Custom Board
          </Text>
          <View style={customModalStyles.sizeRow}>
            <CycleNumber label="cols" value={cols} onChange={setCols} colors={colors} />
            <Text style={[customModalStyles.cross, { color: colors.modalSubText }]} allowFontScaling={false}>×</Text>
            <CycleNumber label="rows" value={rows} onChange={setRows} colors={colors} />
          </View>
          <TouchableOpacity
            style={[customModalStyles.startBtn, { backgroundColor: colors.buttonBackground }]}
            onPress={() => onConfirm(rows, cols)}
            accessibilityRole="button"
          >
            <Text style={[customModalStyles.startBtnText, { color: colors.buttonText }]} allowFontScaling={false}>
              Start Game
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={customModalStyles.cancelBtn} onPress={onCancel} accessibilityRole="button">
            <Text style={[customModalStyles.cancelText, { color: colors.modalSubText }]} allowFontScaling={false}>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

interface Props {
  onStartGame: (rows: number, cols: number) => void;
  resetSignal?: number;
}

export function GameMenuScreen({ onStartGame, resetSignal }: Props) {
  const { colors } = useTheme();
  const [selectedIndex, setSelectedIndex] = useState(DEFAULT_INDEX);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const scrollToDefault = () => {
    scrollRef.current?.scrollTo({ x: SCREEN_WIDTH * DEFAULT_INDEX, animated: true });
    setSelectedIndex(DEFAULT_INDEX);
  };

  // Scroll to 4×4 on mount
  useEffect(() => {
    const t = setTimeout(scrollToDefault, 50);
    return () => clearTimeout(t);
  }, []);

  // Reset to 4×4 when Play tab is re-pressed on menu
  useEffect(() => {
    if (resetSignal) scrollToDefault();
  }, [resetSignal]);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setSelectedIndex(index);
  };

  const selectedOption = BOARD_OPTIONS[selectedIndex];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text
          style={[styles.title, { color: colors.headerText }]}
          allowFontScaling={false}
        >
          2048
        </Text>

        <View style={styles.carouselContainer}>
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleScroll}
          >
            {BOARD_OPTIONS.map((option) => {
              const { tileSize, boardWidth, boardHeight } = previewDimensions(option.rows, option.cols);
              return (
                <View
                  key={`${option.rows}x${option.cols}`}
                  style={[styles.carouselItem, { width: SCREEN_WIDTH }]}
                >
                  <View
                    style={[
                      styles.mockBoard,
                      { backgroundColor: colors.boardBackground, width: boardWidth, height: boardHeight },
                    ]}
                  >
                    {option.grid.map((row, rowIndex) =>
                      row.map((value, colIndex) => {
                        const tileColors = value
                          ? getTileColors(value, colors.tiles)
                          : null;
                        return (
                          <View
                            key={`${rowIndex}-${colIndex}`}
                            style={[
                              styles.mockCell,
                              {
                                width: tileSize,
                                height: tileSize,
                                backgroundColor: tileColors
                                  ? tileColors.background
                                  : colors.cellBackground,
                              },
                            ]}
                          >
                            {value !== null && (
                              <Text
                                style={[
                                  styles.mockTileText,
                                  {
                                    color: tileColors!.text,
                                    fontSize:
                                      value >= 100
                                        ? tileSize * 0.28
                                        : tileSize * 0.36,
                                  },
                                ]}
                                allowFontScaling={false}
                              >
                                {value}
                              </Text>
                            )}
                          </View>
                        );
                      }),
                    )}
                  </View>
                  <Text
                    style={[styles.sizeLabel, { color: colors.headerText }]}
                    allowFontScaling={false}
                  >
                    {option.label ?? `${option.cols}×${option.rows}`}
                  </Text>
                </View>
              );
            })}
          </ScrollView>

          {/* Dot indicators */}
          <View style={styles.dots}>
            {BOARD_OPTIONS.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      i === selectedIndex
                        ? colors.buttonBackground
                        : colors.cellBackground,
                  },
                ]}
              />
            ))}
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.startButton,
            { backgroundColor: colors.buttonBackground },
          ]}
          onPress={() => selectedIndex === CUSTOM_INDEX ? setShowCustomModal(true) : onStartGame(selectedOption.rows, selectedOption.cols)}
          accessibilityLabel="Start game"
          accessibilityRole="button"
        >
          <Text
            style={[styles.startButtonText, { color: colors.buttonText }]}
            allowFontScaling={false}
          >
            Start Game
          </Text>
        </TouchableOpacity>
      </View>

      <CustomSizeModal
        visible={showCustomModal}
        onConfirm={(rows, cols) => { setShowCustomModal(false); onStartGame(rows, cols); }}
        onCancel={() => setShowCustomModal(false)}
        colors={colors}
      />
    </SafeAreaView>
  );
}

const CAROUSEL_HEIGHT = PREVIEW_BOARD_SIZE + 76;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 40,
  },
  title: {
    fontSize: 64,
    fontWeight: "900",
  },
  carouselContainer: {
    height: CAROUSEL_HEIGHT,
    width: "100%",
  },
  carouselItem: {
    alignItems: "center",
    gap: 16,
  },
  mockBoard: {
    borderRadius: 8,
    padding: PREVIEW_PADDING,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: PREVIEW_GAP,
  },
  mockCell: {
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  mockTileText: {
    fontWeight: "800",
  },
  sizeLabel: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 1,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  startButton: {
    height: 56,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: "800",
  },
});

const cycleStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 4,
  },
  number: {
    fontSize: 52,
    fontWeight: '800',
    lineHeight: 60,
    minWidth: 44,
    textAlign: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});

const customModalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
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
    gap: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
  },
  sizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  cross: {
    fontSize: 36,
    fontWeight: '300',
    marginBottom: 20,
  },
  startBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  startBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  cancelBtn: {
    paddingVertical: 4,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
