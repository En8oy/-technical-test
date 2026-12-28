import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { PressableScale } from '@/components/motion';
import { Radius, Spacing } from '@/constants/theme';
import { productRef, track } from '@/data/analytics';
import { isSoldOut, type Product } from '@/data/product';
import { useCart } from '@/hooks/use-cart';
import { useTheme } from '@/hooks/use-theme';

import { AddToCart } from './add-to-cart';
import { Price, Rating, StockLabel } from './product-facts';
import { ProductImage } from './product-image';

export const openProduct = (id: string) => router.push({ pathname: '/product/[id]', params: { id } });

/** Catalog card: what's needed to decide without opening the detail, plus the cart control. */
export function ProductCard({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { qtyOf } = useCart();
  const soldOut = isSoldOut(product);
  const atLimit = !soldOut && qtyOf(product.id) >= product.stock;
  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      <PressableScale
        style={styles.body}
        hoverScale={1}
        onPress={() => {
          track({ type: 'product_clicked', ...productRef(product) });
          openProduct(product.id);
        }}
        accessibilityRole="link"
        accessibilityLabel={product.title}>
        <ProductImage picture={product.picture} faded={soldOut} />
        <Text variant="titleSmall" numberOfLines={2} style={styles.name}>
          {product.name}
        </Text>
        <Text variant="bodySmall" numberOfLines={1} style={{ color: colors.textSecondary }}>
          {[product.formFactor, product.connection].filter(Boolean).join(' · ')}
        </Text>
        <Rating product={product} />
        <View style={styles.bottom}>
          <Price product={product} />
          {/* The disabled button already says "sold out" */}
          <View style={styles.stock}>
            {atLimit ? (
              <Text variant="labelMedium" style={{ color: colors.warning }}>
                {t('product.limitReached')}
              </Text>
            ) : soldOut ? null : (
              <StockLabel stock={product.stock} />
            )}
          </View>
        </View>
      </PressableScale>
      <AddToCart product={product} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: Radius.lg, padding: Spacing.sm, gap: Spacing.sm },
  body: { flex: 1, gap: 2 },
  name: { fontWeight: '600', minHeight: 40, marginTop: Spacing.sm },
  bottom: { flexGrow: 1, justifyContent: 'flex-end', marginTop: Spacing.xs },
  stock: { minHeight: 16 },
});
