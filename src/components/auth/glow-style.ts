import type { ViewStyle } from 'react-native';

import { withAlpha } from '@/lib/color';

/** A light that fades out to nothing. */
export const glowStyle = (color: string): ViewStyle => ({
  experimental_backgroundImage: `radial-gradient(circle closest-side, ${color}, ${withAlpha(color, 0.45)} 40%, ${withAlpha(color, 0.12)} 75%, ${withAlpha(color, 0)} 100%)`,
});
