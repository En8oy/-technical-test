import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { PressableScale } from '@/components/motion';
import { Radius, Spacing } from '@/constants/theme';
import type { Product } from '@/data/product';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney } from '@/lib/format';

import { openProduct } from './product-card';
import { ProductImage } from './product-image';

export type RecommendationKind = 'upgrade' | 'cheaper' | 'alternative';
type Props = {
  kind: RecommendationKind;
  product: Product;
  comparedTo: Product;
  /** Units being replaced: the price difference shown is for all of them */
  units?: number;
  action?: ReactNode;
};

/** A suggested product and, first of all, the reason: how much more space or how much money. */
export function RecommendationCard({ kind, product, comparedTo, units = 1, action }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const difference = (product.price - comparedTo.price) * units;
  const price = formatMoney(Math.abs(difference));
  const { capacity } = product;
  const reason = {
    upgrade:
      difference > 0
        ? t('recommendations.upgradeFor', { capacity, price })
        : difference < 0
          ? t('recommendations.upgradeSaving', { capacity, price })
          : t('recommendations.upgradeSamePrice', { capacity }),
    cheaper: t('recommendations.cheaperBy', { price }),
    alternative: t('recommendations.alternativeCapacity', { capacity }),
  }[kind];

  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      <PressableScale
        style={styles.row}
        hoverScale={1}
        onPress={() => openProduct(product.id)}
        accessibilityRole="link"
        accessibilityLabel={`${t(`recommendations.${kind}`)}: ${product.name}. ${reason}`}>
        <ProductImage picture={product.picture} width={104} />
        <View style={styles.info}>
          <Text variant="labelMedium" style={{ color: colors.primary }}>
            {t(`recommendations.${kind}`)}
          </Text>
          <Text variant="titleSmall" style={styles.bold}>
            {reason}
          </Text>
          <Text variant="bodySmall" numberOfLines={1} style={{ color: colors.textSecondary }}>
            {product.name}
          </Text>
          <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
            {`${formatMoney(product.price)} · ${product.connection}`}
          </Text>
        </View>
      </PressableScale>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.lg, padding: Spacing.md, gap: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  info: { flex: 1, gap: 2 },
  bold: { fontWeight: '700' },
});
