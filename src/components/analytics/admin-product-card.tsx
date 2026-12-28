import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { PressableScale } from '@/components/motion';
import { Price, ProductImage, StockLabel } from '@/components/products';
import { Radius, Spacing } from '@/constants/theme';
import type { ProductStats } from '@/data/analytics';
import type { Product } from '@/data/product';
import { useTheme } from '@/hooks/use-theme';
import { formatNumber } from '@/lib/format';

import { useDuration } from './use-product-summary';

export const openProductReport = (id: string) => router.push({ pathname: '/admin-product/[id]', params: { id } });

/** Same card as the store, with metrics where the shopper has the cart button. */
export function AdminProductCard({ product, stats }: { product: Product; stats: ProductStats }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const duration = useDuration();
  const metrics = [
    { label: t('admin.metrics.views'), value: formatNumber(stats.views) },
    { label: t('admin.metrics.clicks'), value: formatNumber(stats.clicks) },
    { label: t('admin.metrics.time'), value: duration(stats.seconds) },
    { label: t('admin.metrics.sold'), value: formatNumber(stats.sold) },
  ];
  return (
    <PressableScale
      style={[styles.card, { backgroundColor: colors.surface }]}
      hoverScale={1}
      onPress={() => openProductReport(product.id)}
      accessibilityRole="link"
      accessibilityLabel={`${product.name}. ${metrics.map((m) => `${m.label}: ${m.value}`).join(', ')}`}>
      <ProductImage picture={product.picture} faded={product.stock <= 0} />
      <Text variant="titleSmall" numberOfLines={2} style={styles.name}>
        {product.name}
      </Text>
      <Price product={product} />
      <StockLabel stock={product.stock} detailed />
      <View style={[styles.metrics, { borderTopColor: colors.border }]}>
        {metrics.map(({ label, value }) => (
          <View key={label} style={styles.metric}>
            <Text variant="labelSmall" style={{ color: colors.textSecondary }}>
              {label}
            </Text>
            <Text variant="titleSmall">{value}</Text>
          </View>
        ))}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: Radius.lg, padding: Spacing.sm, gap: 2 },
  name: { fontWeight: '600', minHeight: 40, marginTop: Spacing.sm },
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: Spacing.sm,
    marginTop: 'auto',
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  metric: { width: '50%' },
});
