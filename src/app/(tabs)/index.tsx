import { router, useLocalSearchParams } from 'expo-router';
import { useDeferredValue, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Text } from 'react-native-paper';

import { InstallBanner } from '@/components/install';
import { CatalogToolbar, ProductGrid, ProductGridSkeleton } from '@/components/products';
import { EmptyState, ErrorState } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { SIMULATIONS } from '@/data/catalog';
import { NO_FILTERS, queryProducts, type ProductQuery } from '@/data/product-query';
import { useCatalog } from '@/hooks/use-catalog';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';

const INITIAL_QUERY: ProductQuery = { search: '', filters: NO_FILTERS, sort: 'recommended' };

/** CATALOG (home): search, filters and sort over the whole catalog, in a virtualized grid. */
export default function CatalogScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { products, status, error, reload } = useCatalog();
  const [query, setQuery] = useState(INITIAL_QUERY);
  // Typing stays instant: the results catch up right after
  const deferredQuery = useDeferredValue(query);
  const results = queryProducts(products, deferredQuery);

  // /?simulate=slow|empty|error shows the API's test modes; retrying goes back to the real catalog
  const { simulate } = useLocalSearchParams<{ simulate?: string }>();
  const simulation = SIMULATIONS.find((s) => s === simulate);
  useEffect(() => {
    if (simulation) reload(simulation);
  }, [simulation, reload]);
  const retry = () => {
    if (simulation) router.setParams({ simulate: undefined });
    reload();
  };

  if (status === 'error') return <ErrorState message={errorMessage(error)} onRetry={retry} />;
  if (status === 'ready' && !products.length)
    return (
      <EmptyState
        icon="package-variant"
        title={t('catalog.emptyTitle')}
        message={t('catalog.emptyMessage')}
        actionLabel={t('common.retry')}
        onAction={retry}
      />
    );

  const header = (
    <View style={styles.header}>
      <Text variant="bodyMedium" style={{ color: colors.textSecondary }} accessibilityLiveRegion="polite">
        {t('catalog.results', { count: results.length })}
      </Text>
      {status === 'loadingMore' ? <ActivityIndicator size={16} accessibilityLabel={t('catalog.loadingMore')} /> : null}
      {status === 'partial' ? (
        <View style={styles.partial}>
          <Text variant="bodySmall" style={[styles.partialText, { color: colors.danger }]}>
            {t('catalog.partial')}
          </Text>
          <Button compact onPress={retry}>
            {t('common.retry')}
          </Button>
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <CatalogToolbar
        products={products}
        query={query}
        resultCount={results.length}
        onChange={(patch) => setQuery((q) => ({ ...q, ...patch }))}
      />
      {status === 'loading' ? (
        <ProductGridSkeleton header={<InstallBanner />} />
      ) : (
        <ProductGrid
          key={JSON.stringify(deferredQuery)} // a new search starts from the top
          products={results}
          header={
            <>
              <InstallBanner />
              {header}
            </>
          }
          refreshing={false}
          onRefresh={retry}
          ListEmptyComponent={
            <EmptyState
              icon="magnify-close"
              title={t('common.noResults')}
              message={t('catalog.noResultsMessage')}
              actionLabel={t('catalog.clearFilters')}
              onAction={() => setQuery((q) => ({ ...INITIAL_QUERY, sort: q.sort }))}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: 40,
    paddingHorizontal: Spacing.xs,
  },
  partial: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  partialText: { flexShrink: 1 },
});
