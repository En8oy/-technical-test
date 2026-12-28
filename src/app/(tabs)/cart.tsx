import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, Divider, Text } from 'react-native-paper';

import { CartLineRow, CartUpgrade, PayButton } from '@/components/products';
import { EmptyState, Screen } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useCart } from '@/hooks/use-cart';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import { celebrate } from '@/lib/celebrate';
import { formatMoney } from '@/lib/format';

/** CART: saved on the device and checked against live price and stock every time it opens. */
export default function CartScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const { lines, count, subtotal, placeOrder } = useCart();

  if (!lines.length)
    return (
      <EmptyState
        icon="cart-outline"
        title={t('cart.empty')}
        message={t('cart.emptyMessage')}
        actionLabel={t('product.seeCatalog')}
        onAction={() => router.navigate('/')}
      />
    );

  const summary = (
    <View style={styles.summary}>
      <View style={styles.row}>
        <Text variant="titleMedium">{t('cart.subtotal')}</Text>
        <Text variant="titleLarge" style={styles.total} accessibilityLiveRegion="polite">
          {formatMoney(subtotal)}
        </Text>
      </View>
      <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
        {`${t('cart.subtotalNote')} ${t('cart.demoNote')}`}
      </Text>
      <PayButton lines={lines.filter((l) => l.qty > 0)} />
      <Button
        mode="outlined"
        disabled={!count}
        contentStyle={styles.cta}
        onPress={() => {
          placeOrder(lines.filter((l) => l.qty > 0));
          router.push('/thank-you');
          celebrate();
        }}>
        {t('cart.checkout')}
      </Button>
    </View>
  );

  return (
    <Screen width="wide" footer={isWide ? undefined : summary}>
      <View style={[styles.layout, isWide && styles.layoutWide]}>
        <View style={[styles.main, isWide && styles.mainWide]}>
          <View style={[styles.box, { backgroundColor: colors.surface }]}>
            <Text variant="titleMedium" style={styles.count} accessibilityRole="header">
              {t('cart.items', { count })}
            </Text>
            {lines.map((line, i) => (
              <View key={line.id}>
                {i > 0 ? <Divider /> : null}
                <CartLineRow line={line} />
              </View>
            ))}
          </View>
          <CartUpgrade />
        </View>
        {isWide ? <View style={[styles.box, styles.side, { backgroundColor: colors.surface }]}>{summary}</View> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  layout: { gap: Spacing.lg },
  layoutWide: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.xl },
  main: { gap: Spacing.lg },
  mainWide: { flex: 2 },
  side: { flex: 1, paddingVertical: Spacing.lg },
  box: { borderRadius: Radius.lg, paddingHorizontal: Spacing.lg },
  count: { fontWeight: '700', paddingTop: Spacing.lg },
  summary: { gap: Spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  total: { fontWeight: '700', fontVariant: ['tabular-nums'] },
  cta: { height: 48 },
});
