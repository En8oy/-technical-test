import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { Spacing } from '@/constants/theme';
import { LOW_STOCK, type Product } from '@/data/product';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney, formatNumber } from '@/lib/format';

/** Stars and number of reviews, or "no reviews" so an unrated product isn't read as a bad one. */
export function Rating({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  if (!product.reviews)
    return (
      <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
        {t('product.noReviews')}
      </Text>
    );
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={t('product.rating', { rating: product.rating, count: product.reviews })}>
      <Icon source="star" size={14} color={colors.warning} />
      <Text variant="bodySmall">{product.rating.toFixed(1)}</Text>
      <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
        ({formatNumber(product.reviews)})
      </Text>
    </View>
  );
}

export function Price({ product, large }: { product: Product; large?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={styles.price}>
      <Text variant={large ? 'headlineMedium' : 'titleMedium'} style={styles.bold}>
        {formatMoney(product.price)}
      </Text>
      {product.listPrice ? (
        <>
          <Text variant="bodySmall" style={[styles.strike, { color: colors.textSecondary }]}>
            {formatMoney(product.listPrice)}
          </Text>
          <Text variant="labelMedium" style={{ color: colors.success }}>
            -{product.discountPercent}%
          </Text>
        </>
      ) : null}
    </View>
  );
}

/** Availability in words and color: sold out, last units or (only when `detailed`) units available. */
export function StockLabel({ stock, detailed }: { stock: number; detailed?: boolean }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  if (stock <= 0)
    return (
      <Text variant="labelMedium" style={{ color: colors.danger }}>
        {t('product.soldOut')}
      </Text>
    );
  if (stock <= LOW_STOCK)
    return (
      <Text variant="labelMedium" style={{ color: colors.warning }}>
        {t('product.left', { count: stock })}
      </Text>
    );
  return detailed ? (
    <Text variant="labelMedium" style={{ color: colors.success }}>
      {t('product.available', { count: stock })}
    </Text>
  ) : null;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  price: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: Spacing.sm },
  bold: { fontWeight: '700' },
  strike: { textDecorationLine: 'line-through' },
});
