import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Chip, Searchbar } from 'react-native-paper';

import { Spacing } from '@/constants/theme';
import type { Product } from '@/data/product';
import { activeFilterCount, CAPACITY_TIERS, toggleFilter, type ProductQuery } from '@/data/product-query';
import { ContentWidth, useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';

import { FilterSheet } from './filter-sheet';
import { SortSheet } from './sort-sheet';

type Props = {
  products: Product[];
  query: ProductQuery;
  resultCount: number;
  onChange: (patch: Partial<ProductQuery>) => void;
};

/** Always visible above the list: search, sort, filters and one-tap capacity (the first thing people choose). */
export function CatalogToolbar({ products, query, resultCount, onChange }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { gutter } = useResponsive();
  const [open, setOpen] = useState<'filters' | 'sort' | null>(null);
  const active = activeFilterCount(query.filters);

  return (
    <View style={[styles.root, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      <View style={[styles.inner, { maxWidth: ContentWidth.wide }]}>
        <Searchbar
          placeholder={t('catalog.searchPlaceholder')}
          value={query.search}
          onChangeText={(search) => onChange({ search })}
          clearAccessibilityLabel={t('common.clearSearch')}
          autoCorrect={false}
          returnKeyType="search"
          style={[styles.search, { marginHorizontal: gutter, backgroundColor: colors.surfaceAlt }]}
          inputStyle={[styles.searchInput, { color: colors.text }]}
          placeholderTextColor={colors.textSecondary}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.chips, { paddingHorizontal: gutter }]}>
          <Chip
            icon="tune-variant"
            mode={active ? 'flat' : 'outlined'}
            onPress={() => setOpen('filters')}
            accessibilityLabel={
              active
                ? `${t('catalog.filters')}, ${t('catalog.filtersActive', { count: active })}`
                : t('catalog.filters')
            }>
            {active ? `${t('catalog.filters')} (${active})` : t('catalog.filters')}
          </Chip>
          <Chip
            icon="sort"
            mode={query.sort === 'recommended' ? 'outlined' : 'flat'}
            onPress={() => setOpen('sort')}
            accessibilityLabel={`${t('catalog.sortTitle')}: ${t(`catalog.sorts.${query.sort}`)}`}>
            {t(`catalog.sorts.${query.sort}`)}
          </Chip>
          {CAPACITY_TIERS.map(({ key, label }) => {
            const selected = query.filters.capacity.includes(key);
            return (
              <Chip
                key={key}
                mode={selected ? 'flat' : 'outlined'}
                selected={selected}
                onPress={() => onChange({ filters: toggleFilter(query.filters, 'capacity', key) })}>
                {label}
              </Chip>
            );
          })}
        </ScrollView>
      </View>
      <FilterSheet
        visible={open === 'filters'}
        onDismiss={() => setOpen(null)}
        products={products}
        query={query}
        resultCount={resultCount}
        onChange={(filters) => onChange({ filters })}
      />
      <SortSheet
        visible={open === 'sort'}
        onDismiss={() => setOpen(null)}
        value={query.sort}
        onChange={(sort) => onChange({ sort })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { borderBottomWidth: StyleSheet.hairlineWidth },
  inner: { width: '100%', alignSelf: 'center', paddingVertical: Spacing.sm, gap: Spacing.sm },
  search: { height: 48, elevation: 0 },
  searchInput: { minHeight: 48, fontSize: 16 }, // under 16px, iOS Safari zooms in on focus
  chips: { gap: Spacing.sm, paddingVertical: 2 },
});
