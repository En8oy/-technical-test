import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { Radius, Spacing } from '@/constants/theme';
import { eventGroup, type StoredEvent } from '@/data/analytics';
import { useTheme } from '@/hooks/use-theme';
import { formatDateTime, formatMoney } from '@/lib/format';

import { useDuration } from './use-product-summary';

const ICONS = { products: 'eye-outline', offers: 'tag-outline', orders: 'cart-outline' } as const;

/** One thing a guest did, in words. */
export function EventRow({ event }: { event: StoredEvent }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const duration = useDuration();

  const describe = () => {
    switch (event.type) {
      case 'product_clicked':
      case 'product_viewed':
        return event.productName;
      case 'product_time':
        return `${event.productName} · ${duration(event.seconds)}`;
      case 'cart_updated':
      case 'order_placed':
        return event.units
          ? `${event.lines.map((l) => `${l.qty} × ${l.productName}`).join(', ')} · ${formatMoney(event.total)}`
          : t('cart.empty');
      case 'offer_shown':
      case 'offer_opened':
      case 'offer_accepted':
        return `${t(`admin.offerKinds.${event.kind}`)}: ${event.toProductName}`;
    }
  };

  return (
    <View style={[styles.row, { backgroundColor: colors.surface }]}>
      <Icon source={ICONS[eventGroup(event)]} size={22} color={colors.primary} />
      <View style={styles.info}>
        <Text variant="titleSmall">{t(`admin.eventTypes.${event.type}`)}</Text>
        <Text variant="bodySmall">{describe()}</Text>
        <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
          {`${formatDateTime(event.at)} · ${t('admin.guest', { id: event.visitorId.slice(-6) })}`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.md, padding: Spacing.md, borderRadius: Radius.lg },
  info: { flex: 1, gap: 2 },
});
