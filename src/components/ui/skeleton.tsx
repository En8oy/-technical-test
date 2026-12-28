import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Easing, StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * SKELETON LOADERS: pulse placeholders shaped like the real content.
 * Use instead of a spinner when the layout is known (lists, cards, detail).
 *   <Skeleton width="60%" height={20} />   <SkeletonText lines={3} />
 */

/** One shared pulse for every skeleton inside it (keeps them in sync, one animation). */
function usePulse() {
  const [v] = useState(() => new Animated.Value(0.45));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.45, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  return v;
}

/** Wrap a group of skeletons so they pulse together; announces "loading" to screen readers. */
export function SkeletonGroup({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { t } = useTranslation();
  const opacity = usePulse();
  return (
    <Animated.View
      style={[{ opacity }, style]}
      accessibilityRole="progressbar"
      accessibilityLabel={t('common.loading')}>
      {children}
    </Animated.View>
  );
}

export function Skeleton({
  width = '100%',
  height = 16,
  radius = Radius.sm,
  circle,
  aspectRatio,
  style,
}: {
  width?: DimensionValue;
  height?: number;
  /** for image placeholders: size by ratio instead of height */
  aspectRatio?: number;
  radius?: number;
  circle?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        aspectRatio
          ? { width, aspectRatio, borderRadius: radius }
          : { width: circle ? height : width, height, borderRadius: circle ? height / 2 : radius },
        { backgroundColor: colors.border },
        style,
      ]}
    />
  );
}

export function SkeletonText({ lines = 3, lineHeight = 14 }: { lines?: number; lineHeight?: number }) {
  return (
    <View style={styles.text}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} height={lineHeight} width={i === lines - 1 && lines > 1 ? '60%' : '100%'} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ text: { gap: Spacing.sm } });
