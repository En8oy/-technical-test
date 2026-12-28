import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { Motion } from '@/constants/theme';

type Props = Omit<ViewProps, 'style'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** position in a list: adds a small stagger (capped at Motion.maxStagger) */
  index?: number;
  /** explicit delay in ms (overrides index) */
  delay?: number;
  /** starting vertical offset in px (0 = fade only) */
  offset?: number;
  duration?: number;
};

/**
 * Fades (and slightly rises) its content in when it mounts.
 * Use this instead of Reanimated `entering` layout animations: on web those leave the
 * element `position: absolute`, which collapses flex rows. This only animates opacity
 * and transform, so layout is never affected.
 */
export function FadeInView({
  children,
  style,
  index = 0,
  delay,
  offset = 10,
  duration = Motion.normal,
  ...rest
}: Props) {
  const progress = useSharedValue(0);
  const wait = delay ?? Math.min(index, Motion.maxStagger) * Motion.stagger;

  useEffect(() => {
    progress.set(withDelay(wait, withTiming(1, { duration })));
  }, [progress, wait, duration]);

  const animated = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: (1 - progress.get()) * offset }],
  }));

  return (
    <Animated.View {...rest} style={[style, animated]}>
      {children}
    </Animated.View>
  );
}
