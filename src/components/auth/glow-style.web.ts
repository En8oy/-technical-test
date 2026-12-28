import type { ViewStyle } from 'react-native';

import { withAlpha } from '@/lib/color';

/** Same light with the web property name, which React Native's types don't have. */
export const glowStyle = (color: string): ViewStyle =>
  ({
    backgroundImage: `radial-gradient(circle closest-side, ${color}, ${withAlpha(color, 0.45)} 40%, ${withAlpha(color, 0.12)} 75%, ${withAlpha(color, 0)} 100%)`,
  }) as ViewStyle;
