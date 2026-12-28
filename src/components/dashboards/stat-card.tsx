import { StyleSheet, View } from 'react-native';
import { Card, Icon, Text } from 'react-native-paper';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/color';

type Props = {
  icon: string;
  label: string;
  value: string;
  /** accent color (default primary): use success / warning / danger tokens for status KPIs */
  color?: string;
};

/** KPI tile: tinted icon, big value, label. */
export function StatCard({ icon, label, value, color }: Props) {
  const { colors } = useTheme();
  const accent = color ?? colors.primary;
  return (
    <Card mode="elevated" style={styles.card}>
      <Card.Content style={styles.content}>
        <View style={[styles.icon, { backgroundColor: withAlpha(accent, 0.12) }]}>
          <Icon source={icon} size={20} color={accent} />
        </View>
        <Text variant="titleLarge" numberOfLines={1} style={styles.value}>
          {value}
        </Text>
        <Text variant="labelMedium" numberOfLines={1} style={{ color: colors.textSecondary }}>
          {label}
        </Text>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1 },
  content: { gap: Spacing.xs, paddingHorizontal: Spacing.md },
  icon: { width: 36, height: 36, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  value: { fontWeight: '800', marginTop: Spacing.xs },
});
