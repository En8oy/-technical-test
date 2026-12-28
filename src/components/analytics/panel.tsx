import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { Section } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Titled block of the stats screen; `note` explains how the numbers are counted. */
export function Panel({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <Section title={title}>
      <View style={[styles.box, { backgroundColor: colors.surface }]}>
        {note ? (
          <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
            {note}
          </Text>
        ) : null}
        {children}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: Radius.lg, padding: Spacing.lg, gap: Spacing.lg },
});
