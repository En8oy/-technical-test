import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';

import { PressableScale } from '@/components/motion';
import { useToast } from '@/components/toast';
import { Spacing } from '@/constants/theme';
import type { ResolvedLine } from '@/data/cart';
import { useAppStore } from '@/data/store';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney } from '@/lib/format';

import { openProduct } from './product-card';
import { ProductImage } from './product-image';
import { QuantityStepper } from './quantity-stepper';

/** Cart line with its quantity, total and a notice when price or stock changed since it was added. */
export function CartLineRow({ line }: { line: ResolvedLine }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const toast = useToast();
  const { setCartItem } = useAppStore();
  const { qty, issue, previousPrice, ...item } = line;

  const change = (next: number) => {
    // Removing must also work for sold out lines, whose stock is 0
    setCartItem(item, next);
    if (next <= 0 && qty > 0)
      toast({ message: t('cart.removed'), action: { label: t('cart.undo'), onPress: () => setCartItem(item, qty) } });
  };

  const notice =
    issue === 'unavailable'
      ? t('cart.unavailable')
      : issue === 'reduced'
        ? t('cart.reduced', { count: qty })
        : qty >= item.stock
          ? t('cart.maxReached')
          : null;

  return (
    <View style={styles.row}>
      <PressableScale
        onPress={() => openProduct(item.id)}
        accessibilityRole="link"
        accessibilityLabel={item.name}
        style={styles.picture}>
        <ProductImage picture={item.picture} faded={issue === 'unavailable'} />
      </PressableScale>
      <View style={styles.info}>
        <View style={styles.top}>
          <View style={styles.flex}>
            <Text variant="titleSmall" numberOfLines={2}>
              {item.name}
            </Text>
            <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
              {t('cart.unitPrice', { price: formatMoney(item.price) })}
            </Text>
          </View>
          <IconButton
            icon="close"
            size={20}
            style={styles.remove}
            onPress={() => change(0)}
            accessibilityLabel={t('cart.remove', { name: item.name })}
          />
        </View>
        {notice ? (
          <Text variant="bodySmall" style={{ color: issue ? colors.danger : colors.warning }}>
            {notice}
          </Text>
        ) : null}
        {previousPrice && issue !== 'unavailable' ? (
          <Text variant="bodySmall" style={{ color: colors.warning }}>
            {t(previousPrice < item.price ? 'cart.priceUp' : 'cart.priceDown', { price: formatMoney(previousPrice) })}
          </Text>
        ) : null}
        {issue === 'unavailable' ? null : (
          <View style={styles.bottom}>
            <QuantityStepper name={item.name} qty={qty} stock={item.stock} onChange={change} />
            <Text variant="titleMedium" style={styles.total}>
              {formatMoney(item.price * qty)}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.md, paddingVertical: Spacing.md },
  picture: { width: 88 },
  info: { flex: 1, gap: Spacing.xs },
  flex: { flex: 1 },
  top: { flexDirection: 'row', gap: Spacing.sm },
  remove: { margin: 0, marginTop: -Spacing.sm, marginRight: -Spacing.sm, width: 44, height: 44 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  total: { fontWeight: '700', fontVariant: ['tabular-nums'] },
});
