import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';

import { Radius, Spacing } from '@/constants/theme';
import type { CartLine } from '@/data/cart';
import { useAppStore } from '@/data/store';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney } from '@/lib/format';

/** One cart line: thumbnail, title, unit price, quantity stepper, line total, remove. */
export function CartLineRow({ line }: { line: CartLine }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { setCartQty } = useAppStore();
  const atMax = line.maxQty !== undefined && line.qty >= line.maxQty;

  return (
    <View style={styles.row}>
      <Image source={line.image} style={styles.thumb} contentFit="cover" />
      <View style={styles.info}>
        <Text variant="titleSmall" numberOfLines={2} style={styles.bold}>
          {line.title}
        </Text>
        <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
          {formatMoney(line.price)}
        </Text>
        <View style={[styles.stepper, { borderColor: colors.border }]}>
          <IconButton
            icon={line.qty === 1 ? 'delete-outline' : 'minus'}
            size={16}
            onPress={() => setCartQty(line.id, line.qty - 1)}
            accessibilityLabel={line.qty === 1 ? t('cart.remove', { title: line.title }) : t('form.decrease')}
          />
          <Text variant="labelLarge" style={styles.qty} accessibilityLiveRegion="polite">
            {line.qty}
          </Text>
          <IconButton
            icon="plus"
            size={16}
            disabled={atMax}
            onPress={() => setCartQty(line.id, line.qty + 1)}
            accessibilityLabel={t('form.increase')}
          />
        </View>
      </View>
      <View style={styles.end}>
        <Text variant="titleSmall" style={styles.bold}>
          {formatMoney(line.price * line.qty)}
        </Text>
        <IconButton
          icon="close"
          size={18}
          onPress={() => setCartQty(line.id, 0)}
          accessibilityLabel={t('cart.remove', { title: line.title })}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.md, paddingVertical: Spacing.md },
  thumb: { width: 88, height: 88, borderRadius: Radius.md },
  info: { flex: 1, gap: 2 },
  bold: { fontWeight: '700' },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: Radius.full,
    marginTop: Spacing.xs,
  },
  qty: { minWidth: 24, textAlign: 'center' },
  end: { alignItems: 'flex-end', justifyContent: 'space-between' },
});
