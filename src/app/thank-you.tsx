import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';

import { ProductCard, ProductImage } from '@/components/products';
import { EmptyState, ErrorState, LoadingState, Screen, Section } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { findPopular } from '@/data/recommendations';
import { useAppStore } from '@/data/store';
import { useCatalog } from '@/hooks/use-catalog';
import { usePaymentReturn } from '@/hooks/use-payment-return';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';
import { formatMoney } from '@/lib/format';

/** THANK YOU: summary of the last order (demo or paid on Stripe) and a reason to keep browsing. */
export default function ThankYouScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const { lastOrder } = useAppStore();
  const { products } = useCatalog();
  const { confirming, error, retry } = usePaymentReturn();
  const goToCatalog = () => router.dismissTo('/');

  if (error) return <ErrorState message={errorMessage(error)} onRetry={retry} />;
  if (confirming) return <LoadingState />;
  if (!lastOrder)
    return (
      <EmptyState
        icon="receipt-text-outline"
        title={t('thanks.emptyTitle')}
        message={t('thanks.emptyMessage')}
        actionLabel={t('product.seeCatalog')}
        onAction={goToCatalog}
      />
    );

  const popular = findPopular(
    products,
    lastOrder.lines.map((l) => l.id),
  );

  return (
    <Screen width="medium">
      <View style={styles.hero}>
        <Icon source="check-circle" size={56} color={colors.success} />
        <Text variant="headlineSmall" style={[styles.bold, styles.center]} accessibilityRole="header">
          {t('thanks.title')}
        </Text>
        <Text variant="bodyMedium" style={[styles.center, { color: colors.textSecondary }]}>
          {t(lastOrder.paid ? 'thanks.paid' : 'thanks.demo', { id: lastOrder.id })}
        </Text>
      </View>

      <Section title={t('thanks.summary')}>
        <View style={[styles.box, { backgroundColor: colors.surface }]}>
          {lastOrder.lines.map((line) => (
            <View key={line.id} style={styles.line}>
              <ProductImage picture={line.picture} width={64} />
              <View style={styles.flex}>
                <Text variant="bodyMedium" numberOfLines={2}>
                  {line.name}
                </Text>
                <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
                  {t('thanks.quantity', { qty: line.qty, price: formatMoney(line.price) })}
                </Text>
              </View>
              <Text variant="titleSmall">{formatMoney(line.price * line.qty)}</Text>
            </View>
          ))}
          <View style={[styles.line, styles.totalRow, { borderTopColor: colors.border }]}>
            <Text variant="titleMedium" style={styles.flex}>
              {t('cart.subtotal')}
            </Text>
            <Text variant="titleMedium" style={styles.bold}>
              {formatMoney(lastOrder.total)}
            </Text>
          </View>
        </View>
      </Section>

      <Button mode="contained" contentStyle={styles.cta} onPress={goToCatalog}>
        {t('thanks.keepShopping')}
      </Button>

      {popular.length ? (
        <Section title={t('recommendations.popular')}>
          <View style={styles.grid}>
            {popular.map((product) => (
              <View key={product.id} style={[styles.cell, { width: isWide ? '25%' : '50%' }]}>
                <ProductCard product={product} />
              </View>
            ))}
          </View>
        </Section>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  center: { textAlign: 'center' },
  hero: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.lg },
  box: { borderRadius: Radius.lg, padding: Spacing.lg, gap: Spacing.md },
  line: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  totalRow: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: Spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -Spacing.xs },
  cell: { padding: Spacing.xs },
  cta: { height: 48 },
});
