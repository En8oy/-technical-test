import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, Icon, Searchbar, Text } from 'react-native-paper';

import { Sheet } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { ITEM_CATEGORIES, ITEM_SORTS, type ItemSort } from '@/data/items';
import { useAccess } from '@/hooks/use-access';
import { useTheme } from '@/hooks/use-theme';

/** 'all' | 'favorites' | a category */
export type ExploreFilter = 'all' | 'favorites' | (typeof ITEM_CATEGORIES)[number];

type Props = {
  search: string;
  onSearch: (q: string) => void;
  filter: ExploreFilter;
  onFilter: (f: ExploreFilter) => void;
  sort: ItemSort;
  onSort: (s: ItemSort) => void;
  /** undefined while loading */
  total?: number;
};

/** Search + filter chips + result count + sort picker (sheet). Lives in the list header. */
export function ExploreToolbar({ search, onSearch, filter, onFilter, sort, onSort, total }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { can } = useAccess();
  const [sortOpen, setSortOpen] = useState(false);
  const filters: { value: ExploreFilter; label: string; icon?: string }[] = [
    { value: 'all', label: t('explore.all') },
    ...ITEM_CATEGORIES.map((c) => ({ value: c, label: t(`items.categories.${c}`) })),
    ...(can('favorites.use')
      ? [{ value: 'favorites' as const, label: t('explore.favorites'), icon: 'heart-outline' }]
      : []),
  ];

  return (
    <View style={styles.root}>
      <Searchbar placeholder={t('explore.searchPlaceholder')} value={search} onChangeText={onSearch} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {filters.map((f) => (
          <Chip
            key={f.value}
            icon={f.icon}
            selected={filter === f.value}
            showSelectedCheck={false}
            mode={filter === f.value ? 'flat' : 'outlined'}
            onPress={() => onFilter(f.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: filter === f.value }}>
            {f.label}
          </Chip>
        ))}
      </ScrollView>
      <View style={styles.row}>
        <Text variant="labelLarge" style={{ color: colors.textSecondary }}>
          {total === undefined ? ' ' : t('explore.results', { count: total })}
        </Text>
        <Button compact icon="sort" onPress={() => setSortOpen(true)}>
          {t('explore.sortBy', { sort: t(`items.sorts.${sort}`) })}
        </Button>
      </View>

      <Sheet visible={sortOpen} onDismiss={() => setSortOpen(false)} title={t('explore.sortTitle')}>
        <View accessibilityRole="radiogroup">
          {(Object.keys(ITEM_SORTS) as ItemSort[]).map((s) => (
            <Pressable
              key={s}
              accessibilityRole="radio"
              accessibilityState={{ checked: s === sort }}
              onPress={() => {
                onSort(s);
                setSortOpen(false);
              }}
              style={[styles.sortRow, s === sort && { backgroundColor: colors.primarySoft }]}>
              <Text
                variant="bodyLarge"
                style={[styles.flex, s === sort && { color: colors.primary, fontWeight: '700' }]}>
                {t(`items.sorts.${s}`)}
              </Text>
              {s === sort ? <Icon source="check" size={22} color={colors.primary} /> : null}
            </Pressable>
          ))}
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: Spacing.md },
  chips: { gap: Spacing.sm, paddingVertical: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
  },
  flex: { flex: 1 },
});
