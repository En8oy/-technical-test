import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { FAB } from 'react-native-paper';

import { ExploreToolbar, ItemCard, type ExploreFilter } from '@/components/items';
import { EmptyState, ErrorState, GridList, SkeletonCard, SkeletonGroup } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { ITEM_SORTS, itemsRepo, type Item, type ItemSort } from '@/data/items';
import { useAppStore } from '@/data/store';
import { useAccess } from '@/hooks/use-access';
import { useDebounce } from '@/hooks/use-debounce';
import { useInfiniteList } from '@/hooks/use-infinite-list';
import { useResponsive } from '@/hooks/use-responsive';
import { errorMessage } from '@/lib/errors';

const SKELETONS = Array.from({ length: 6 }, (_, i) => ({ id: `skeleton-${i}` }) as Item);

/**
 * EXPLORE: TEMPLATE PAGE (list → detail), backed by a Repository (mock / REST / Supabase).
 * Search (debounced), filter chips (category / favorites), sort sheet, infinite scroll,
 * pull to refresh, skeletons, error/retry, empty states and a "new item" FAB.
 */
export default function ExploreScreen() {
  const { t } = useTranslation();
  const { favorites } = useAppStore();
  const { isWide, columns, gutter } = useResponsive();
  const [search, setSearch] = useState('');
  const { can } = useAccess();
  // ?filter=favorites (e.g. from the customer home) preselects a chip
  const params = useLocalSearchParams<{ filter?: ExploreFilter }>();
  const [filter, setFilter] = useState<ExploreFilter>(params.filter ?? 'all');
  const [sort, setSort] = useState<ItemSort>('newest');
  const q = useDebounce(search, 250);

  const list = useInfiniteList(itemsRepo, {
    search: q || undefined,
    sort: ITEM_SORTS[sort],
    filters: {
      // managers also see hidden items; everyone else only the visible catalog
      active: can('items.manage') ? undefined : true,
      category: filter !== 'all' && filter !== 'favorites' ? filter : undefined,
      // favorites with no ids: match nothing instead of "no filter"
      id: filter === 'favorites' ? (favorites.length ? favorites : ['__none__']) : undefined,
    },
  });

  const header = (
    <ExploreToolbar
      search={search}
      onSearch={setSearch}
      filter={filter}
      onFilter={setFilter}
      sort={sort}
      onSort={setSort}
      total={list.loading ? undefined : list.total}
    />
  );

  const empty =
    filter === 'favorites' && !q ? (
      <EmptyState icon="heart-outline" title={t('explore.noFavorites')} message={t('explore.noFavoritesMessage')} />
    ) : (
      <EmptyState
        icon="magnify-close"
        title={t('common.noResults')}
        message={t('common.tryAnotherSearch')}
        actionLabel={t('common.clearSearch')}
        onAction={() => {
          setSearch('');
          setFilter('all');
        }}
      />
    );

  return (
    <View style={styles.flex}>
      <GridList
        data={list.loading ? SKELETONS : list.items}
        keyExtractor={(i) => i.id}
        animateItems={!list.loading}
        onRefresh={list.refresh}
        refreshing={list.refreshing}
        onEndReached={list.loadMore}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={header}
        ListEmptyComponent={
          list.error ? <ErrorState message={errorMessage(list.error)} onRetry={list.reload} /> : empty
        }
        ListFooterComponent={
          list.loadingMore ? (
            <SkeletonGroup style={[styles.footer, { gap: gutter, paddingHorizontal: gutter / 2 }]}>
              {Array.from({ length: columns }, (_, i) => (
                <View key={i} style={styles.flex}>
                  <SkeletonCard />
                </View>
              ))}
            </SkeletonGroup>
          ) : (
            <View style={styles.fabSpace} />
          )
        }
        renderItem={(item) =>
          list.loading ? (
            <SkeletonGroup>
              <SkeletonCard />
            </SkeletonGroup>
          ) : (
            <ItemCard item={item} />
          )
        }
      />
      {can('items.manage') ? (
        <FAB
          icon="plus"
          label={isWide ? t('explore.newItem') : undefined}
          accessibilityLabel={t('explore.newItem')}
          style={styles.fab}
          onPress={() => router.push('/items/new')}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  footer: { flexDirection: 'row', paddingBottom: Spacing.lg },
  fabSpace: { height: 88 },
  fab: { position: 'absolute', right: Spacing.lg, bottom: Spacing.lg },
});
