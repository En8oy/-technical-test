import type { ErrorBoundaryProps } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import i18n from '@/i18n';
import { logger } from '@/lib/logger';

/**
 * GLOBAL ERROR SCREEN: exported as `ErrorBoundary` from the root layout, so any
 * render error in any screen lands here instead of a blank page.
 * Rendered OUTSIDE the providers (Paper, store) → plain RN components and the i18n
 * singleton (i18n.t) on purpose.
 */
export function AppError({ error, retry }: ErrorBoundaryProps) {
  const c = Colors[useColorScheme() === 'dark' ? 'dark' : 'light'];

  useEffect(() => {
    logger.error(error, { boundary: 'root' });
  }, [error]);

  return (
    <View style={[styles.wrap, { backgroundColor: c.background }]} accessibilityRole="alert">
      <Text style={[styles.icon]}>⚠️</Text>
      <Text style={[styles.title, { color: c.text }]}>{i18n.t('appError.title')}</Text>
      <Text style={[styles.message, { color: c.textSecondary }]}>{i18n.t('appError.message')}</Text>
      {__DEV__ ? <Text style={[styles.dev, { color: c.danger }]}>{error.message}</Text> : null}
      <Pressable
        accessibilityRole="button"
        onPress={retry}
        style={({ pressed }) => [styles.button, { backgroundColor: c.primary, opacity: pressed ? 0.8 : 1 }]}>
        <Text style={[styles.buttonText, { color: c.primaryText }]}>{i18n.t('common.retry')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: Spacing.md },
  icon: { fontSize: 44 },
  title: { fontSize: 22, fontWeight: '700' },
  message: { fontSize: 15, textAlign: 'center', maxWidth: 420 },
  dev: { fontSize: 12, fontFamily: 'monospace', textAlign: 'center', maxWidth: 520 },
  button: {
    marginTop: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.md,
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
