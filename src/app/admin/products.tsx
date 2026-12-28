import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { AdminProductCard } from '@/components/analytics';
import { CatalogToolbar, ProductGrid, ProductGridSkeleton } from '@/components/products';
import { EmptyState, ErrorState } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { PRODUCT_ORDERS, rankProducts, type ProductOrder } from '@/data/analytics';
import { NO_FILTERS, queryProducts, type ProductQuery } from '@/data/product-query';
import { useCatalog } from '@/hooks/use-catalog';
import { useShopperActivity } from '@/hooks/use-shopper-activity';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';

const INITIAL_QUERY: ProductQuery = { search: '', filters: NO_FILTERS, sort: 'recommended' };

/** ADMIN PRODUCTS: the store catalog with metrics. Read-only, because the catalog API can't be edited. */
export default function AdminProductsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { products, status, error, reload } = useCatalog();
  const { data } = useShopperActivity();
  const [query, setQuery] = useState(INITIAL_QUERY);
  const [order, setOrder] = useState<ProductOrder>('mostViewed');
  const deferredQuery = useDeferredValue(query);

  if (status === 'error') return <ErrorState message={errorMessage(error)} onRetry={() => reload()} />;

  const rows = rankProducts(queryProducts(products, deferredQuery), data?.stats.products ?? [], order);
  const statsById = new Map(rows.map((row) => [row.product.id, row.stats]));

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <CatalogToolbar
        products={products}
        query={query}
        resultCount={rows.length}
        onChange={(patch) => setQuery((q) => ({ ...q, ...patch }))}
        sorting={{
          value: order,
          options: PRODUCT_ORDERS.map((value) => ({ value, label: t(`admin.orders.${value}`) })),
          onChange: (value) => setOrder(value as ProductOrder),
        }}
      />
      {status === 'loading' ? (
        <ProductGridSkeleton />
      ) : (
        <ProductGrid
          key={JSON.stringify([deferredQuery, order])} // a new search starts from the top
          dense
          products={rows.map((row) => row.product)}
          renderProduct={(product) => <AdminProductCard product={product} stats={statsById.get(product.id)!} />}
          header={
            <Text variant="bodySmall" style={[styles.note, { color: colors.textSecondary }]}>
              {`${t('catalog.results', { count: rows.length })}. ${t('admin.localNote')}`}
            </Text>
          }
          ListEmptyComponent={
            <EmptyState
              icon="magnify-close"
              title={t('common.noResults')}
              message={t('catalog.noResultsMessage')}
              actionLabel={t('catalog.clearFilters')}
              onAction={() => setQuery(INITIAL_QUERY)}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  note: { paddingHorizontal: Spacing.xs, paddingVertical: Spacing.sm },
});
