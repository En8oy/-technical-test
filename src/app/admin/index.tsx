import * as Linking from 'expo-linking';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { AbandonedCarts, BarRow, OfferStats, Panel, ProductStats, StatTile } from '@/components/analytics';
import { DetailSkeleton } from '@/components/screen-skeletons';
import { ConfirmDialog, EmptyState, ErrorState, Screen } from '@/components/ui';
import { env } from '@/config/env';
import { Spacing } from '@/constants/theme';
import { analytics } from '@/data/analytics';
import { useResponsive } from '@/hooks/use-responsive';
import { useShopperActivity } from '@/hooks/use-shopper-activity';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';
import { formatMoney, formatNumber } from '@/lib/format';

/** us.i.posthog.com receives events; us.posthog.com is where people read them */
const postHogUrl = env.posthogHost.replace('.i.posthog.com', '.posthog.com');

/** ADMIN STATS: what shoppers looked at, which offers worked and what they left in the cart. */
export default function AdminScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const { data, error, reload } = useShopperActivity();
  const [confirmClear, setConfirmClear] = useState(false);

  if (error) return <ErrorState message={errorMessage(error)} onRetry={reload} />;
  if (!data) return <DetailSkeleton />;
  const { stats } = data;

  const openPostHog = env.posthogKey ? (
    <Button mode="outlined" icon="open-in-new" onPress={() => Linking.openURL(postHogUrl)}>
      {t('admin.openPostHog')}
    </Button>
  ) : null;
  const note = (
    <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
      {t(env.posthogKey ? 'admin.remoteNote' : 'admin.localNote')}
    </Text>
  );

  if (!stats.visitors)
    return (
      <Screen width="medium">
        <EmptyState icon="chart-box-outline" title={t('admin.emptyTitle')} message={t('admin.emptyMessage')} />
        {note}
        {openPostHog}
      </Screen>
    );

  const kpis = [
    { label: t('admin.kpis.revenue'), value: formatMoney(stats.revenue) },
    { label: t('admin.kpis.orders'), value: formatNumber(stats.orders) },
    { label: t('admin.kpis.offerRevenue'), value: formatMoney(stats.offerRevenue) },
    { label: t('admin.kpis.abandoned'), value: formatNumber(stats.abandoned.length) },
  ];
  const steps = [
    { key: 'visitors', count: stats.visitors },
    { key: 'viewed', count: stats.funnel.viewed },
    { key: 'addedToCart', count: stats.funnel.addedToCart },
    { key: 'ordered', count: stats.funnel.ordered },
  ] as const;

  return (
    <Screen width="wide">
      {note}
      <View style={styles.kpis}>
        {kpis.map((kpi) => (
          <View key={kpi.label} style={[styles.kpi, isWide && styles.kpiWide]}>
            <StatTile {...kpi} />
          </View>
        ))}
      </View>
      <View style={[styles.columns, isWide && styles.columnsWide]}>
        <View style={[styles.column, isWide && styles.flex]}>
          <Panel title={t('admin.funnel')} note={t('admin.funnelNote')}>
            {steps.map(({ key, count }) => (
              <BarRow
                key={key}
                label={t(`admin.steps.${key}`)}
                value={formatNumber(count)}
                ratio={count / stats.visitors}
              />
            ))}
          </Panel>
          <OfferStats offers={stats.offers} />
        </View>
        <View style={[styles.column, isWide && styles.flex]}>
          <ProductStats products={stats.products} />
          <AbandonedCarts carts={stats.abandoned} recovered={stats.recovered} />
        </View>
      </View>
      <View style={styles.actions}>
        {openPostHog}
        <Button textColor={colors.danger} icon="delete-outline" onPress={() => setConfirmClear(true)}>
          {t('admin.clear')}
        </Button>
      </View>
      <ConfirmDialog
        visible={confirmClear}
        onDismiss={() => setConfirmClear(false)}
        title={t('admin.clearTitle')}
        message={t('admin.clearBody')}
        confirmLabel={t('admin.clear')}
        tone="danger"
        onConfirm={() => analytics.clear()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  kpi: { flexBasis: '46%', flexGrow: 1 },
  kpiWide: { flexBasis: '22%' },
  columns: { gap: Spacing.lg },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.xl },
  column: { gap: Spacing.lg },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, justifyContent: 'space-between' },
});
