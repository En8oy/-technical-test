import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  name: string;
  qty: number;
  stock: number;
  /** 0 (default): going below one unit removes the product · 1: used to choose a quantity before adding */
  min?: 0 | 1;
  onChange: (qty: number) => void;
};

/** − qty + limited to the stock. */
export function QuantityStepper({ name, qty, stock, min = 0, onChange }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const removes = min === 0 && qty <= 1;
  return (
    <View style={[styles.root, { backgroundColor: colors.primarySoft }]}>
      <IconButton
        icon={removes ? 'delete-outline' : 'minus'}
        size={20}
        style={styles.button}
        iconColor={colors.primary}
        disabled={qty <= min}
        onPress={() => onChange(qty - 1)}
        accessibilityLabel={removes ? t('cart.remove', { name }) : t('product.fewer', { name })}
      />
      <Text variant="titleSmall" style={styles.qty} accessibilityLiveRegion="polite">
        {qty}
      </Text>
      <IconButton
        icon="plus"
        size={20}
        style={styles.button}
        iconColor={colors.primary}
        disabled={qty >= stock}
        onPress={() => onChange(qty + 1)}
        accessibilityLabel={t('product.more', { name })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: Radius.md },
  button: { margin: 0, width: 44, height: 44 },
  qty: { minWidth: 28, textAlign: 'center', fontWeight: '700', fontVariant: ['tabular-nums'] },
});
