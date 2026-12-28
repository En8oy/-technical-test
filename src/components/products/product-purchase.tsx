import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { Spacing } from '@/constants/theme';
import { toCartItem } from '@/data/cart';
import { isSoldOut, type Product } from '@/data/product';
import { useCart } from '@/hooks/use-cart';
import { useTheme } from '@/hooks/use-theme';

import { Price, StockLabel } from './product-facts';
import { QuantityStepper } from './quantity-stepper';

/**
 * Product page purchase box: choose how many, add them, then go to the cart when ready.
 * Adding doesn't leave the page, because the upgrade and the cheaper option are right below.
 */
export function ProductPurchase({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { qtyOf, addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);

  const inCart = qtyOf(product.id);
  /** Units that can still be added: what's in the cart counts against the stock */
  const remaining = Math.max(0, product.stock - inCart);
  const selected = Math.min(quantity, remaining);
  const soldOut = isSoldOut(product);

  /** Explains why the plus button is off; null = show the stock instead */
  const limitMessage = () => {
    if (soldOut) return null;
    if (!remaining) return t('product.allInCart');
    if (selected < remaining) return null;
    if (inCart) return t('product.maxReached', { count: remaining });
    return selected > 1 ? t('product.limitReached') : null;
  };
  const message = limitMessage();

  return (
    <View style={styles.root}>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Price product={product} large />
          {message ? (
            <Text variant="labelMedium" style={{ color: colors.warning }} accessibilityLiveRegion="polite">
              {message}
            </Text>
          ) : (
            <StockLabel stock={product.stock} detailed />
          )}
        </View>
        {remaining ? (
          <View style={styles.stepper}>
            <QuantityStepper name={product.name} qty={selected} min={1} stock={remaining} onChange={setQuantity} />
          </View>
        ) : null}
      </View>
      <View style={styles.row}>
        <Button
          mode="contained"
          icon={remaining ? 'cart-plus' : undefined}
          disabled={!remaining}
          style={styles.flex}
          contentStyle={styles.button}
          accessibilityLabel={soldOut ? t('product.soldOut') : t('product.addNamed', { name: product.name })}
          onPress={() => {
            addToCart(toCartItem(product), selected);
            setQuantity(1);
          }}>
          {t(soldOut ? 'product.soldOut' : 'product.add')}
        </Button>
        {inCart ? (
          <Button
            mode="outlined"
            style={styles.flex}
            contentStyle={styles.button}
            onPress={() => router.navigate('/cart')}>
            {t('product.goToCart')}
          </Button>
        ) : null}
      </View>
      {inCart ? (
        <Text variant="bodySmall" style={{ color: colors.textSecondary }} accessibilityLiveRegion="polite">
          {t('product.inCart', { count: inCart })}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  flex: { flex: 1 },
  stepper: { width: 140 },
  button: { height: 48 },
});
