import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useResponsive } from '@/hooks/use-responsive';

import { StatTile } from './stat-tile';

/** Headline numbers: two per row on phones, one row on wide screens. */
export function KpiGrid({ items }: { items: { label: string; value: string }[] }) {
  const { isWide } = useResponsive();
  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <View key={item.label} style={[styles.item, isWide && styles.itemWide]}>
          <StatTile {...item} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  item: { flexBasis: '46%', flexGrow: 1 },
  itemWide: { flexBasis: '15%' },
});
