import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { PressableScale } from '@/components/motion';
import { Radius, Spacing } from '@/constants/theme';
import { track, type OfferKind, type OfferRef } from '@/data/analytics';
import type { Product } from '@/data/product';
import { useOfferTracking } from '@/hooks/use-analytics';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney } from '@/lib/format';

import { openProduct } from './product-card';
import { ProductImage } from './product-image';

type Props = {
  kind: OfferKind;
  placement: OfferRef['placement'];
  product: Product;
  comparedTo: Product;
  /** Units being replaced: the price difference shown is for all of them */
  units?: number;
  action?: ReactNode;
};

export const toOffer = (kind: OfferKind, from: Product, to: Product, placement: OfferRef['placement']): OfferRef => ({
  kind,
  placement,
  fromProductId: from.id,
  fromProductName: from.name,
  toProductId: to.id,
  toProductName: to.name,
});

/** A suggested product and, first of all, the reason: how much more space or how much money. */
export function RecommendationCard({ kind, placement, product, comparedTo, units = 1, action }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const offer = toOffer(kind, comparedTo, product, placement);
  useOfferTracking(offer);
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
        onPress={() => {
          track({ type: 'offer_opened', ...offer });
          openProduct(product.id);
        }}
        accessibilityRole="link"
        accessibilityLabel={`${t(`recommendations.${kind}`)}: ${product.name}. ${reason}`}>
        <ProductImage picture={product.picture} width={104} />
        <View style={styles.info}>
          <Text
            variant="labelMedium"
            style={[
              styles.tag,
              kind === 'alternative'
                ? { backgroundColor: colors.primarySoft }
                : { backgroundColor: colors.accent, color: colors.accentText },
            ]}>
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
  tag: {
    alignSelf: 'flex-start',
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    fontWeight: '700',
  },
  bold: { fontWeight: '700' },
});
