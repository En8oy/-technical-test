import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** One headline number. */
export function StatTile({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.tile, { backgroundColor: colors.surface }]}>
      <Text variant="labelMedium" style={{ color: colors.textSecondary }}>
        {label}
      </Text>
      <Text variant="headlineSmall" style={styles.value}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, borderRadius: Radius.lg, padding: Spacing.lg, gap: Spacing.xs, justifyContent: 'space-between' },
  value: { fontWeight: '700' },
});
