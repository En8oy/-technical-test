import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { Spacing } from '@/constants/theme';
import type { Product } from '@/data/product';
import { useTheme } from '@/hooks/use-theme';
import { formatNumber } from '@/lib/format';

export function ProductSpecs({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const speed = (value?: number) => (value ? t('product.speed', { speed: formatNumber(value) }) : '');
  const specs = [
    { label: t('catalog.groups.capacity'), value: product.capacity },
    { label: t('catalog.groups.formFactor'), value: product.formFactor },
    { label: t('catalog.groups.connection'), value: product.connection },
    { label: t('product.read'), value: speed(product.readMbs) },
    { label: t('product.write'), value: speed(product.writeMbs) },
  ].filter((spec) => spec.value);

  return (
    <View style={styles.root}>
      <Text variant="titleMedium" style={styles.bold} accessibilityRole="header">
        {t('product.specs')}
      </Text>
      {specs.map(({ label, value }) => (
        <View key={label} style={[styles.row, { borderBottomColor: colors.border }]}>
          <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
            {label}
          </Text>
          <Text variant="bodyMedium" style={styles.value}>
            {value}
          </Text>
        </View>
      ))}
      <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
        {t('product.sku', { sku: product.sku })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: Spacing.xs, marginTop: Spacing.sm },
  bold: { fontWeight: '700' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  value: { fontWeight: '600' },
});
