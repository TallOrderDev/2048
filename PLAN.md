# 2048 Mobile Game — Implementation Plan

## Context
Building a polished mobile 2048 game from scratch in an empty directory. The game targets Android first with iOS compatibility, using Expo for the simplest cross-platform setup. The goal is a clean, trustworthy UI suitable for all ages, with smooth animations and local high score persistence.

---

## Tech Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | **Expo SDK 55, managed workflow** | Zero native/gradle/Xcode config; just run `npx expo start`. Eject later if needed. |
| Language | **TypeScript (strict)** | Catches grid index/state bugs at compile time |
| Animations | **React Native Reanimated 4** | UI-thread worklets = smooth 60fps. Bundled with Expo SDK 55. Babel plugin added to babel.config.js. |
| Gestures | **React Native Gesture Handler 2** | Pairs naturally with Reanimated, runs on UI thread, bundled with Expo SDK 55. `Gesture.Pan()` for swipe detection. |
| Navigation | **Expo Router v3** | File-based tabs, built into Expo SDK 55 |
| Storage | **@react-native-async-storage/async-storage 2.x** | Standard, Expo-supported, sufficient for top-5 scores |
| Theming | **`useColorScheme()` + custom ThemeContext** | No extra library needed, fully reactive to system preference |

> **Bundler note**: React Native uses **Metro** (not Webpack/Vite). Vite is a web bundler and cannot target native Android/iOS. The `babel.config.js` includes the Reanimated plugin but otherwise never needs to be touched.

---

## Project Structure

```
first-game/
├── .gitignore
├── app.json                        # Expo config (scheme, orientation, dark mode)
├── tsconfig.json
├── babel.config.js                 # babel-preset-expo + reanimated plugin
├── assets/
├── src/
│   ├── types/index.ts              # All shared TS interfaces (TileData, GameState, Direction…)
│   ├── constants/
│   │   ├── GameConfig.ts           # WIN_VALUE=2048, GRID_SIZE=4, animation durations
│   │   ├── Layout.ts               # Computed tile/board sizes from screen width
│   │   └── Colors.ts               # LightColors + DarkColors token objects
│   ├── game/
│   │   ├── boardUtils.ts           # Pure utils: rotate, transpose, emptyGrid, randomCell
│   │   └── engine.ts               # Pure engine: mergeRow, moveBoard, spawnTile, checkWin, checkGameOver
│   ├── hooks/
│   │   ├── useGameLogic.ts         # Stateful React bridge to engine; owns GameState
│   │   ├── useSwipeGesture.ts      # Gesture.Pan() → Direction callback
│   │   └── useHighScores.ts        # AsyncStorage CRUD for top-5 scores
│   ├── context/
│   │   ├── ThemeContext.tsx        # ThemeProvider + useTheme()
│   │   └── GameContext.tsx         # GameProvider + useGame()
│   ├── components/
│   │   ├── Board/
│   │   │   ├── BoardBackground.tsx # 16 static grey cells
│   │   │   └── Board.tsx           # GestureDetector + absolute-positioned Tiles
│   │   ├── Tile/
│   │   │   ├── TileColors.ts       # value → {background, text} map
│   │   │   └── Tile.tsx            # Animated tile (Reanimated: position, scale, opacity)
│   │   ├── ScoreBoard.tsx          # Current score + best score
│   │   ├── GameHeader.tsx          # Title + ScoreBoard + New Game button
│   │   ├── WinModal.tsx            # "Keep Going" / "End Game" overlay
│   │   ├── GameOverModal.tsx       # "Try Again" overlay
│   │   ├── HighScoreList.tsx       # Renders top-5 rows
│   │   └── ThemedText.tsx          # Text pre-wired to theme colors
│   └── screens/
│       ├── GameScreen.tsx          # Composes Header + Board + Modals
│       └── HighScoresScreen.tsx    # Composes title + HighScoreList
└── app/
    ├── _layout.tsx                 # Root: ThemeProvider + GameProvider + Slot
    ├── (tabs)/
    │   ├── _layout.tsx             # Tab bar: "Play" + "Scores"
    │   ├── index.tsx               # → GameScreen
    │   └── scores.tsx              # → HighScoresScreen
    └── +not-found.tsx
```

---

## Key Algorithms

### Merge (canonical left direction)

```
Input: [2, 0, 2, 4]
1. Compact: [2, 2, 4]
2. Merge adjacent equals L→R (each tile merges once):
   - 2==2 → 4, skip consumed cell
   - Result: [4, 4], points += 4
3. Compact + pad: [4, 4, null, null]
```

### Direction normalization via matrix rotation

All four directions reduce to `mergeRow` (left):
- `right` → rotate 180° → mergeLeft → rotate 180°
- `up` → rotate 90° CW → mergeLeft → rotate 90° CCW
- `down` → rotate 90° CCW → mergeLeft → rotate 90° CW

### Win / Game Over
- **Win**: any tile `value >= 2048`, checked only when `phase === 'playing'` — triggers `WinModal` with "Keep Going" / "End Game" options
  - "Keep Going" → phase becomes `'won_continuing'`, game proceeds indefinitely, win check never fires again
  - "End Game" → phase becomes `'game_over'`
- **Game over**: board full AND no adjacent pair shares a value → `GameOverModal` with "Try Again"

---

## Animation Design

Using React Native Reanimated 4 (`useSharedValue`, `useAnimatedStyle`, `withTiming`, `withSpring`).

| Event | Mechanism | Duration |
|---|---|---|
| Tile slide | `withTiming(targetX/Y, { easing: Easing.out(Easing.cubic) })` | 120ms |
| Merge pop | `withSequence(withSpring(1.15), withSpring(1.0))` | ~200ms |
| New tile appear | Delay 120ms → `withTiming(opacity: 0→1)` + `withSpring(scale: 0.5→1)` | 100ms |
| Modal entrance | `withSpring(scale: 0.8→1)` + `withTiming(opacity: 0→1)` | ~150ms |

Each tile holds its own `useSharedValue` for x, y, scale, opacity. Tiles are `position: absolute`, keyed by stable `tile.id`. `clearAnimationFlags()` fires via `setTimeout(120)` after each move to reset `isNew`/`isMerged`.

---

## Types (src/types/index.ts)

```typescript
TileData:  { id: string; value: number; row: number; col: number; isNew: boolean; isMerged: boolean }
GamePhase: 'playing' | 'won' | 'won_continuing' | 'game_over'
GameState: { tiles: TileData[]; score: number; phase: GamePhase }
Direction: 'up' | 'down' | 'left' | 'right'
HighScore: { score: number; date: string; id: string }  // date = ISO 8601
```

---

## High Score Storage Schema

```json
{
  "version": 1,
  "scores": [
    { "score": 14812, "date": "2026-03-23T14:55:00.000Z", "id": "abc123" }
  ]
}
```

Key: `@2048:highscores`. Top 5, sorted descending by score. `version` field enables future schema migration.

---

## Theming

- `useColorScheme()` → `'light' | 'dark' | null` (null defaults to light)
- `ThemeContext` distributes a `ColorTokens` object: background, board, cell, tiles (per value), chrome colors
- Tile colors: `colors.tiles[tile.value]` or fall back to `tiles['super']`
- Styles that depend on theme are created with `useMemo(() => StyleSheet.create({...}), [colors])`

---

## Build Order

1. Bootstrap (`npx create-expo-app`) + git init ✓
2. `src/types/index.ts` — data contracts
3. `src/constants/` — GameConfig, Layout, Colors
4. `src/game/boardUtils.ts` + `engine.ts` (pure, no React)
5. `ThemeContext` + `ThemedText`
6. `Board` (static background + gesture shell)
7. `Tile` (static, no animation)
8. `useGameLogic` + `useSwipeGesture` → first playable version
9. Reanimated animations in `Tile`
10. `ScoreBoard` + `GameHeader`
11. `WinModal` + `GameOverModal`
12. `useHighScores` + `HighScoreList` + `HighScoresScreen`
13. Expo Router tab wiring
14. Polish: `expo-haptics` on merge, accessibility labels, SafeAreaView

---

## Verification

- **Engine logic**: `mergeRow` edge cases, all 4 directions, win/lose detection
- **Gesture tests**: all 4 swipe directions, fast flick, tap (no move)
- **Animation**: smooth on physical Android device, no stutter during rapid moves
- **State edge cases**: win at 2048, keep going, fill board → game over, score tally
- **High scores**: persists across app restart, top 5 limit, sorted by score
- **Dark/light**: live toggle on device, all text readable
- **iOS**: SafeAreaView insets on notched simulator
- **Production APK**: `npx eas build --profile preview --platform android`
