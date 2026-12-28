import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  label: string;
  value: string;
  /** 0 to 1, relative to the longest bar of the list */
  ratio: number;
  detail?: string;
};

/** Horizontal bar with its value always visible, so nothing depends on color or hover. */
export function BarRow({ label, value, ratio, detail }: Props) {
  const { colors } = useTheme();
  const width = `${Math.round(Math.min(1, Math.max(0, ratio)) * 100)}%` as const;
  return (
    <View style={styles.row}>
      <View style={styles.header}>
        <Text variant="bodyMedium" numberOfLines={2} style={styles.label}>
          {label}
        </Text>
        <Text variant="labelLarge">{value}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]}>
        <View style={[styles.bar, { width, backgroundColor: colors.primary }]} />
      </View>
      {detail ? (
        <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
          {detail}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: Spacing.xs },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: Spacing.md },
  label: { flex: 1 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  bar: { height: 8, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
});
