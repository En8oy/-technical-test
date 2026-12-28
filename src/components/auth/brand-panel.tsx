import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useReducedMotion } from 'react-native-reanimated';

import { Logo } from '@/components/logo';
import { FadeInView } from '@/components/motion';
import { brand } from '@/config/brand';
import { Motion, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { darken, onColor, withAlpha } from '@/lib/color';

import { GlowBackground } from './glow-background';

/** Animated brand side of the auth screens: full height on wide screens, a short card on phones. */
export function BrandPanel({ compact }: { compact?: boolean }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const active = useRotatingIndex(brand.features.length);
  const feature = brand.features[active];
  const background = darken(colors.brand, 0.78);
  const text = onColor(background);

  return (
    <View style={[compact ? styles.card : styles.panel, { backgroundColor: background }]}>
      <GlowBackground compact={compact} />
      <View style={[styles.content, compact && styles.contentCompact]}>
        <View style={styles.brand}>
          <Logo size={compact ? 32 : 48} inverted />
          <Text variant={compact ? 'titleMedium' : 'headlineSmall'} style={[styles.bold, { color: text }]}>
            {brand.name}
          </Text>
        </View>
        {/* The key restarts the entrance with each message */}
        <FadeInView key={feature.key} duration={Motion.slow} style={compact ? styles.messageCompact : styles.message}>
          {compact ? null : <Icon source={feature.icon} size={36} color={colors.accent} />}
          <Text variant={compact ? 'titleLarge' : 'displaySmall'} style={[styles.bold, { color: text }]}>
            {t(`brand.features.${feature.key}`)}
          </Text>
        </FadeInView>
        <View style={styles.dots}>
          {brand.features.map((f, i) => (
            <View
              key={f.key}
              style={[
                styles.dot,
                { backgroundColor: withAlpha(text, 0.3) },
                i === active && [styles.dotActive, { backgroundColor: colors.accent }],
              ]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

function useRotatingIndex(length: number) {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (reducedMotion) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % length), Motion.message);
    return () => clearInterval(timer);
  }, [reducedMotion, length]);
  return index;
}

const styles = StyleSheet.create({
  panel: { flex: 1, justifyContent: 'center', padding: Spacing.xxxl, overflow: 'hidden' },
  card: { borderRadius: Radius.xl, overflow: 'hidden', padding: Spacing.lg },
  content: { width: '100%', maxWidth: 480, alignSelf: 'center', gap: Spacing.xxl },
  contentCompact: { gap: Spacing.md },
  brand: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  bold: { fontWeight: '800' },
  // Fixed heights: messages with one line more or less don't move the rest
  message: { gap: Spacing.lg, minHeight: 184 },
  messageCompact: { minHeight: 56 },
  dots: { flexDirection: 'row', gap: Spacing.sm },
  dot: { width: Spacing.sm, height: Spacing.xs, borderRadius: Radius.full },
  dotActive: { width: Spacing.xl },
});
