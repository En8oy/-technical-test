import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, Switch, Text } from 'react-native-paper';

import { Sheet } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import type { Product } from '@/data/product';
import {
  activeFilterCount,
  CAPACITY_TIERS,
  FILTER_GROUPS,
  filterOptions,
  NO_FILTERS,
  toggleFilter,
  type FilterGroup,
  type Filters,
  type ProductQuery,
} from '@/data/product-query';

type Props = {
  visible: boolean;
  onDismiss: () => void;
  products: Product[];
  query: ProductQuery;
  resultCount: number;
  onChange: (filters: Filters) => void;
};

const optionLabel = (group: FilterGroup, value: string) =>
  group === 'capacity' ? (CAPACITY_TIERS.find((tier) => tier.key === value)?.label ?? value) : value;

/** Every filter with how many products each option leaves. Applies as you tap; the button shows the result. */
export function FilterSheet({ visible, onDismiss, products, query, resultCount, onChange }: Props) {
  const { t } = useTranslation();
  const { filters } = query;
  const footer = (
    <View style={styles.footer}>
      <Button disabled={!activeFilterCount(filters)} onPress={() => onChange(NO_FILTERS)}>
        {t('common.clear')}
      </Button>
      <Button mode="contained" onPress={onDismiss} style={styles.flex} contentStyle={styles.cta}>
        {t('catalog.showResults', { count: resultCount })}
      </Button>
    </View>
  );

  return (
    <Sheet visible={visible} onDismiss={onDismiss} title={t('catalog.filters')} footer={footer}>
      <View style={styles.content}>
        <View style={styles.switchRow}>
          <Text variant="titleSmall" style={styles.flex}>
            {t('catalog.inStockOnly')}
          </Text>
          <Switch
            value={filters.inStockOnly}
            onValueChange={(inStockOnly) => onChange({ ...filters, inStockOnly })}
            accessibilityLabel={t('catalog.inStockOnly')}
          />
        </View>
        {/* Counting is only worth it while the sheet is open */}
        {visible
          ? FILTER_GROUPS.map((group) => (
              <View key={group} style={styles.group}>
                <Text variant="titleSmall" accessibilityRole="header">
                  {t(`catalog.groups.${group}`)}
                </Text>
                <View style={styles.options}>
                  {filterOptions(products, query, group).map(({ value, count }) => {
                    const selected = filters[group].includes(value);
                    if (!count && !selected) return null; // it would lead to an empty list
                    return (
                      <Chip
                        key={value}
                        mode={selected ? 'flat' : 'outlined'}
                        selected={selected}
                        onPress={() => onChange(toggleFilter(filters, group, value))}>
                        {`${optionLabel(group, value)} (${count})`}
                      </Chip>
                    );
                  })}
                </View>
              </View>
            ))
          : null}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.xl },
  group: { gap: Spacing.sm },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  switchRow: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  flex: { flex: 1 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  cta: { height: 48 },
});
