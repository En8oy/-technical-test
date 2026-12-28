import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { AbandonedCarts, BarRow, EventRow, KpiGrid, OfferStats, Panel, useDuration } from '@/components/analytics';
import { Price, ProductImage, ProductSpecs, Rating, StockLabel } from '@/components/products';
import { DetailSkeleton } from '@/components/screen-skeletons';
import { EmptyState, ErrorState, Screen, Section } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { productReport, type StoredEvent } from '@/data/analytics';
import type { Product } from '@/data/product';
import { useCatalog } from '@/hooks/use-catalog';
import { useResponsive } from '@/hooks/use-responsive';
import { useShopperActivity } from '@/hooks/use-shopper-activity';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';
import { formatMoney, formatNumber } from '@/lib/format';

const HISTORY_LIMIT = 20;

/** ADMIN PRODUCT: the metrics of one product. */
export default function AdminProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { byId, status, error, reload } = useCatalog();
  const activity = useShopperActivity();
  const product = byId.get(id);

  if (activity.error) return <ErrorState message={errorMessage(activity.error)} onRetry={activity.reload} />;
  if (product && activity.data) return <Report product={product} events={activity.data.events} />;
  if (product || status === 'loading' || status === 'loadingMore') return <DetailSkeleton />;
  if (status !== 'ready') return <ErrorState message={errorMessage(error)} onRetry={() => reload()} />;
  return <EmptyState icon="package-variant-closed-remove" title={t('product.notFoundTitle')} />;
}

function Report({ product, events }: { product: Product; events: StoredEvent[] }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const duration = useDuration();
  const [now] = useState(() => Date.now());
  const report = productReport(events, product.id, now);
  const { stats, funnel } = report;

  const steps = [
    { key: 'viewed', count: funnel.interested },
    { key: 'addedToCart', count: funnel.addedToCart },
    { key: 'ordered', count: funnel.ordered },
  ] as const;

  return (
    <Screen width="wide">
      <Stack.Screen options={{ title: product.name }} />
      <View style={[styles.product, isWide && styles.row]}>
        <View style={isWide && styles.picture}>
          <ProductImage picture={product.picture} size="L" faded={product.stock <= 0} />
        </View>
        <View style={[styles.info, isWide && styles.flex]}>
          <Text variant="headlineSmall" style={styles.bold} accessibilityRole="header">
            {product.name}
          </Text>
          <Rating product={product} />
          <Price product={product} large />
          <StockLabel stock={product.stock} detailed />
        </View>
        {isWide ? (
          <View style={styles.flex}>
            <ProductSpecs product={product} />
          </View>
        ) : null}
      </View>

      <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
        {t('admin.localNote')}
      </Text>
      <KpiGrid
        items={[
          { label: t('admin.metrics.views'), value: formatNumber(stats.views) },
          { label: t('admin.metrics.clicks'), value: formatNumber(stats.clicks) },
          {
            label: t('admin.metrics.timePerView'),
            value: duration(stats.views ? Math.round(stats.seconds / stats.views) : 0),
          },
          { label: t('admin.metrics.sold'), value: formatNumber(stats.sold) },
          { label: t('admin.kpis.revenue'), value: formatMoney(report.revenue) },
        ]}
      />

      <View style={[styles.columns, isWide && styles.row]}>
        <View style={[styles.columns, isWide && styles.flex]}>
          <Panel title={t('admin.funnel')} note={t('admin.funnelNote')}>
            {steps.map(({ key, count }) => (
              <BarRow
                key={key}
                label={t(`admin.steps.${key}`)}
                value={formatNumber(count)}
                ratio={count / Math.max(1, funnel.interested)}
              />
            ))}
          </Panel>
          <OfferStats title={t('admin.suggested')} offers={report.suggested} />
          <OfferStats title={t('admin.alternatives')} offers={report.alternatives} />
          <AbandonedCarts carts={report.abandoned} />
        </View>
        <View style={isWide && styles.flex}>
          <Section title={t('admin.history')}>
            {report.events.length ? null : <Text variant="bodyMedium">{t('admin.historyEmpty')}</Text>}
            {report.events.slice(0, HISTORY_LIMIT).map((event) => (
              <EventRow key={event.id} event={event} />
            ))}
          </Section>
        </View>
      </View>
      {/* On phones the metrics come first: they are what the admin opened the product for */}
      {isWide ? null : <ProductSpecs product={product} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  product: { gap: Spacing.lg },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.xl },
  picture: { width: 300 },
  info: { gap: Spacing.sm },
  columns: { gap: Spacing.lg },
});
