import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';
import { Searchbar, SegmentedButtons, Text } from 'react-native-paper';

import { ProductRow } from '@/components/analytics';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { PRODUCT_ORDERS, rankProducts, type ProductOrder } from '@/data/analytics';
import { NO_FILTERS, queryProducts } from '@/data/product-query';
import { useCatalog } from '@/hooks/use-catalog';
import { ContentWidth, useResponsive } from '@/hooks/use-responsive';
import { useShopperActivity } from '@/hooks/use-shopper-activity';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';

/** ADMIN PRODUCTS: the whole catalog with its stock and shopper interest. Read-only: the API can't be edited. */
export default function AdminProductsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { gutter } = useResponsive();
  const { products, status, error, reload } = useCatalog();
  const { data } = useShopperActivity();
  const [search, setSearch] = useState('');
  const [order, setOrder] = useState<ProductOrder>('mostViewed');
  const deferredSearch = useDeferredValue(search);

  if (status === 'error') return <ErrorState message={errorMessage(error)} onRetry={() => reload()} />;
  if (status === 'loading') return <LoadingState />;

  const found = queryProducts(products, { search: deferredSearch, filters: NO_FILTERS, sort: 'recommended' });
  const rows = rankProducts(found, data?.stats.products ?? [], order);

  return (
    <FlatList
      data={rows}
      keyExtractor={(row) => row.product.id}
      renderItem={({ item }) => <ProductRow {...item} />}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { padding: gutter }]}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.header}>
          <Searchbar value={search} onChangeText={setSearch} placeholder={t('catalog.searchPlaceholder')} />
          <SegmentedButtons
            value={order}
            onValueChange={(value) => setOrder(value as ProductOrder)}
            buttons={PRODUCT_ORDERS.map((value) => ({ value, label: t(`admin.${value}`) }))}
          />
          <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
            {`${t('catalog.results', { count: rows.length })}. ${t('admin.localNote')}`}
          </Text>
        </View>
      }
      ListEmptyComponent={<EmptyState icon="magnify-close" title={t('common.noResults')} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: ContentWidth.medium, alignSelf: 'center', gap: Spacing.sm, flexGrow: 1 },
  header: { gap: Spacing.md, paddingBottom: Spacing.xs },
});
