import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Divider, Text } from 'react-native-paper';

import { CartLineRow } from '@/components/items';
import { FadeInView } from '@/components/motion';
import { useToast } from '@/components/toast';
import { EmptyState, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { cartSubtotal } from '@/data/cart';
import { useAppStore } from '@/data/store';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney } from '@/lib/format';

/** CART: TEMPLATE PAGE. Persisted lines with quantity steppers, summary and checkout. */
export default function CartScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const toast = useToast();
  const { cart, cartCount, clearCart } = useAppStore();
  const subtotal = cartSubtotal(cart);

  if (!cart.length)
    return (
      <EmptyState
        icon="cart-outline"
        title={t('cart.empty')}
        message={t('cart.emptyMessage')}
        actionLabel={t('cart.browse')}
        onAction={() => router.navigate('/explore')}
      />
    );

  const checkout = (
    <Button
      mode="contained"
      icon="lock-outline"
      contentStyle={styles.cta}
      onPress={() => {
        clearCart();
        toast(t('cart.checkoutDone'));
      }}>
      {`${t('cart.checkout')} · ${formatMoney(subtotal)}`}
    </Button>
  );

  const summary = (
    <Card mode="elevated">
      <Card.Content style={styles.summary}>
        <Text variant="titleMedium" style={styles.bold}>
          {t('cart.summary')}
        </Text>
        <Row label={t('cart.items', { count: cartCount })} value={formatMoney(subtotal)} />
        <Row label={t('cart.shipping')} value={t('cart.free')} valueColor={colors.success} />
        <Divider />
        <Row label={t('cart.total')} value={formatMoney(subtotal)} strong />
        {isWide ? checkout : null}
      </Card.Content>
    </Card>
  );

  return (
    <Screen width="wide" footer={isWide ? undefined : checkout}>
      <View style={[styles.layout, isWide && styles.layoutWide]}>
        <Card mode="elevated" style={isWide && styles.lines}>
          <Card.Content>
            <View style={styles.linesHeader}>
              <Text variant="titleMedium" style={styles.bold}>
                {t('cart.items', { count: cartCount })}
              </Text>
              <Button compact icon="delete-sweep-outline" textColor={colors.danger} onPress={clearCart}>
                {t('cart.clear')}
              </Button>
            </View>
            {cart.map((line, i) => (
              <FadeInView key={line.id} index={i}>
                {i > 0 ? <Divider /> : null}
                <CartLineRow line={line} />
              </FadeInView>
            ))}
          </Card.Content>
        </Card>
        <View style={isWide && styles.side}>{summary}</View>
      </View>
    </Screen>
  );
}

function Row({
  label,
  value,
  valueColor,
  strong,
}: {
  label: string;
  value: string;
  valueColor?: string;
  strong?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text variant={strong ? 'titleMedium' : 'bodyMedium'} style={strong && styles.bold}>
        {label}
      </Text>
      <Text
        variant={strong ? 'titleMedium' : 'bodyMedium'}
        style={[strong && styles.bold, valueColor ? { color: valueColor } : null]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  layout: { gap: Spacing.lg },
  layoutWide: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.xl },
  lines: { flex: 2 },
  side: { flex: 1 },
  linesHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  summary: { gap: Spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bold: { fontWeight: '700' },
  cta: { paddingVertical: Spacing.xs },
});
