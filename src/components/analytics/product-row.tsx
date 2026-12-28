import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { Price, ProductImage, StockLabel } from '@/components/products';
import { Radius, Spacing } from '@/constants/theme';
import type { ProductStats } from '@/data/analytics';
import type { Product } from '@/data/product';
import { useTheme } from '@/hooks/use-theme';

import { useProductSummary } from './use-product-summary';

/** One catalog product as the admin needs it: price, stock and how much interest it gets. */
export function ProductRow({ product, stats }: { product: Product; stats: ProductStats }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const summary = useProductSummary();
  return (
    <View style={[styles.row, { backgroundColor: colors.surface }]}>
      <ProductImage picture={product.picture} width={88} faded={product.stock <= 0} />
      <View style={styles.info}>
        <Text variant="titleSmall" numberOfLines={2}>
          {product.name}
        </Text>
        <View style={styles.facts}>
          <Price product={product} />
          <StockLabel stock={product.stock} detailed />
        </View>
        <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
          {`${t('admin.viewCount', { views: stats.views })} · ${summary(stats)}`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md, borderRadius: Radius.lg },
  info: { flex: 1, gap: 2 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: Spacing.md },
});
