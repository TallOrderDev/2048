import { runOnJS } from 'react-native-reanimated';
import { Gesture } from 'react-native-gesture-handler';
import { Direction } from '../types';
import { MIN_SWIPE_DISTANCE } from '../constants/GameConfig';

export function useSwipeGesture(onSwipe: (direction: Direction) => void) {
  const gesture = Gesture.Pan()
    .minDistance(MIN_SWIPE_DISTANCE)
    .onEnd((event) => {
      'worklet';
      const { translationX, translationY } = event;
      const absX = Math.abs(translationX);
      const absY = Math.abs(translationY);

      if (Math.max(absX, absY) < MIN_SWIPE_DISTANCE) return;

      let direction: Direction;
      if (absX > absY) {
        direction = translationX > 0 ? 'right' : 'left';
      } else {
        direction = translationY > 0 ? 'down' : 'up';
      }

      runOnJS(onSwipe)(direction);
    });

  return gesture;
}
