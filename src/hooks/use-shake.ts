import { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

/** Horizontal "no" shake, e.g. for invalid fields: `<Animated.View style={style}>` + `shake()`. */
export function useShake() {
  const x = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const step = (to: number) => withTiming(to, { duration: 50 });
  const shake = () => x.set(withSequence(step(-8), step(8), step(-6), step(6), step(-3), step(0)));
  return { style, shake };
}
