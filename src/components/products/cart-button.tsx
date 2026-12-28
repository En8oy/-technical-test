import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Badge, IconButton } from 'react-native-paper';

import { useCart } from '@/hooks/use-cart';
import { useResponsive } from '@/hooks/use-responsive';

/** Cart shortcut for phone screens without the tab bar (wide screens always show the cart in the top bar). */
export function CartButton() {
  const { t } = useTranslation();
  const { count } = useCart();
  const { isWide } = useResponsive();
  if (isWide) return null;
  return (
    <View>
      <IconButton
        icon="cart-outline"
        style={styles.button}
        onPress={() => router.navigate('/cart')}
        accessibilityLabel={`${t('product.viewCart')}, ${t('cart.items', { count })}`}
      />
      {count ? (
        <View style={styles.badge}>
          <Badge size={18}>{count > 99 ? '99+' : count}</Badge>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  button: { margin: 0, width: 44, height: 44 },
  badge: { position: 'absolute', top: 2, right: 0, pointerEvents: 'none' },
});
