import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';

import { toCartItem } from '@/data/cart';
import { isSoldOut, type Product } from '@/data/product';
import { useCart } from '@/hooks/use-cart';

import { QuantityStepper } from './quantity-stepper';

/** "Add" button that turns into a quantity stepper once the product is in the cart. */
export function AddToCart({ product, label }: { product: Product; label?: string }) {
  const { t } = useTranslation();
  const { qtyOf, setCartItem } = useCart();
  const qty = qtyOf(product.id);
  const soldOut = isSoldOut(product);
  const item = toCartItem(product);

  if (qty > 0)
    return (
      <QuantityStepper
        name={product.name}
        qty={qty}
        stock={product.stock}
        onChange={(next) => setCartItem(item, next)}
      />
    );
  return (
    <Button
      mode="contained"
      disabled={soldOut}
      onPress={() => setCartItem(item, 1)}
      style={styles.button}
      contentStyle={styles.content}
      accessibilityLabel={soldOut ? t('product.soldOut') : t('product.addNamed', { name: product.name })}>
      {soldOut ? t('product.soldOut') : (label ?? t('product.add'))}
    </Button>
  );
}

const styles = StyleSheet.create({
  button: { minWidth: 0 },
  content: { height: 44 },
});
