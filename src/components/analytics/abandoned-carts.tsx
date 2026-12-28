import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { Spacing } from '@/constants/theme';
import type { AbandonedCart } from '@/data/analytics';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, formatMoney } from '@/lib/format';

import { Panel } from './panel';

const LIMIT = 5;

/** What shoppers wanted but didn't order. */
export function AbandonedCarts({ carts, recovered }: { carts: AbandonedCart[]; recovered?: number }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <Panel
      title={t('admin.abandonedTitle')}
      note={[
        t('admin.abandonedNote'),
        recovered === undefined ? '' : t('admin.abandonedRecovered', { count: recovered }),
      ]
        .filter(Boolean)
        .join(' ')}>
      {carts.length ? null : <Text variant="bodyMedium">{t('admin.abandonedEmpty')}</Text>}
      {carts.slice(0, LIMIT).map((cart) => (
        <View key={cart.id} style={styles.cart}>
          <View style={styles.header}>
            <Text variant="titleSmall">{formatMoney(cart.total)}</Text>
            <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
              {formatDate(cart.at)}
            </Text>
          </View>
          <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
            {cart.lines.map((l) => `${l.qty} × ${l.productName}`).join(', ')}
          </Text>
        </View>
      ))}
    </Panel>
  );
}

const styles = StyleSheet.create({
  cart: { gap: Spacing.xs },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: Spacing.md },
});
