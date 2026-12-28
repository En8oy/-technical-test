import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { Motion } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { lighten } from '@/lib/color';

import { glowStyle } from './glow-style';

type Glow = {
  color: string;
  size: number;
  left: `${number}%`;
  top: `${number}%`;
  /** How far it travels, in px */
  drift: { x: number; y: number };
  duration: number;
};

/** Soft lights in the brand colors that drift slowly. Stays still with the OS "reduce motion" setting. */
export function GlowBackground({ compact }: { compact?: boolean }) {
  const { colors } = useTheme();
  const glows: Glow[] = [
    { color: colors.brand, size: 760, left: '20%', top: '-45%', drift: { x: -160, y: 120 }, duration: 1 },
    { color: colors.accent, size: 420, left: '-25%', top: '55%', drift: { x: 140, y: -90 }, duration: 1.3 },
    {
      color: lighten(colors.brand, 0.35),
      size: 520,
      left: '45%',
      top: '50%',
      drift: { x: -130, y: -90 },
      duration: 1.6,
    },
  ];
  const scale = compact ? 0.5 : 1;
  return (
    <View style={[StyleSheet.absoluteFill, styles.clip]} pointerEvents="none">
      {glows.map((glow) => (
        <DriftingGlow key={glow.color} {...glow} size={glow.size * scale} />
      ))}
    </View>
  );
}

function DriftingGlow({ color, size, left, top, drift, duration }: Glow) {
  const progress = useSharedValue(0);
  useEffect(() => {
    const timing = withTiming(1, { duration: Motion.ambient * duration, easing: Easing.inOut(Easing.ease) });
    progress.set(withRepeat(timing, -1, true));
  }, [progress, duration]);

  const animated = useAnimatedStyle(() => ({
    transform: [
      { translateX: progress.get() * drift.x },
      { translateY: progress.get() * drift.y },
      { scale: 1 + progress.get() * 0.25 },
    ],
  }));
  return <Animated.View style={[styles.glow, { left, top, width: size, height: size }, glowStyle(color), animated]} />;
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  glow: { position: 'absolute', opacity: 0.55 },
});
