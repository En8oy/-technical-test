import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Motion } from '@/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** scale while pressed (default 0.97) */
  pressedScale?: number;
  /** scale on mouse hover, web/desktop (default 1.015; 1 = off) */
  hoverScale?: number;
};

/** Pressable with spring "squeeze" on press and a subtle lift on hover. Use it for cards and tiles. */
export function PressableScale({
  children,
  style,
  pressedScale = 0.97,
  hoverScale = 1.015,
  onPressIn,
  onPressOut,
  onHoverIn,
  onHoverOut,
  ...rest
}: Props) {
  const scale = useSharedValue(1);
  const hovered = useSharedValue(false);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const to = (value: number) => scale.set(withSpring(value, Motion.spring));

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e) => {
        to(pressedScale);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        to(hovered.get() ? hoverScale : 1);
        onPressOut?.(e);
      }}
      onHoverIn={(e) => {
        hovered.set(true);
        to(hoverScale);
        onHoverIn?.(e);
      }}
      onHoverOut={(e) => {
        hovered.set(false);
        to(1);
        onHoverOut?.(e);
      }}
      style={[style, animatedStyle]}>
      {children}
    </AnimatedPressable>
  );
}
