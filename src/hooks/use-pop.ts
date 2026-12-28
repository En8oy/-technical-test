import { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { Motion } from '@/constants/theme';

/** Quick scale "pop" for feedback (favorite heart, cart badge): `<Animated.View style={style}>` + `pop()`. */
export function usePop(peak = 1.3) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const pop = () => scale.set(withSequence(withTiming(peak, { duration: 110 }), withSpring(1, Motion.spring)));
  return { style, pop };
}
