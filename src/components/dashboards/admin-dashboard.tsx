import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Divider, List, ProgressBar, Text } from 'react-native-paper';

import { itemImage } from '@/components/items';
import { FadeInView } from '@/components/motion';
import { DashboardSkeleton } from '@/components/screen-skeletons';
import { EmptyState, ErrorState, Screen, Section } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { getAdminStats } from '@/data/dashboard';
import { itemsRepo } from '@/data/items';
import { useAsync } from '@/hooks/use-async';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';
import { formatMoney, formatNumber } from '@/lib/format';

import { Greeting } from './greeting';
import { StatCard } from './stat-card';

/** ADMIN HOME: inventory KPIs, low-stock list, items by category and quick actions. */
export function AdminDashboard() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const { data: stats, loading, error, reload, refresh } = useAsync(getAdminStats);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- refresh after any item change
  useEffect(() => itemsRepo.subscribe(() => refresh()), []);

  if (loading && !stats) return <DashboardSkeleton />;
  if (error || !stats) return <ErrorState message={errorMessage(error)} onRetry={reload} />;

  const kpis = [
    { icon: 'package-variant-closed', label: t('dashboard.admin.kpis.items'), value: formatNumber(stats.total) },
    {
      icon: 'cash-multiple',
      label: t('dashboard.admin.kpis.value'),
      value: formatMoney(stats.inventoryValue),
      color: colors.success,
    },
    {
      icon: 'alert-circle-outline',
      label: t('dashboard.admin.kpis.outOfStock'),
      value: formatNumber(stats.outOfStock),
      color: colors.danger,
    },
    {
      icon: 'eye-off-outline',
      label: t('dashboard.admin.kpis.hidden'),
      value: formatNumber(stats.hidden),
      color: colors.warning,
    },
  ];
  const maxCategory = Math.max(1, ...stats.byCategory.map((c) => c.count));

  const lowStock = (
    <Section title={t('dashboard.admin.lowStock')}>
      <Card mode="elevated">
        {stats.lowStock.length ? (
          stats.lowStock.slice(0, 6).map((item, i) => (
            <View key={item.id}>
              {i > 0 ? <Divider /> : null}
              <List.Item
                title={item.title}
                description={t(`items.categories.${item.category}`)}
                onPress={() => router.push({ pathname: '/details/[id]', params: { id: item.id } })}
                left={() => <Image source={itemImage(item)} style={styles.thumb} contentFit="cover" />}
                right={() => (
                  <Text variant="labelLarge" style={[styles.stockLeft, { color: colors.warning }]}>
                    {t('dashboard.admin.left', { count: item.stock })}
                  </Text>
                )}
              />
            </View>
          ))
        ) : (
          <EmptyState icon="check-circle-outline" title={t('dashboard.admin.allGood')} />
        )}
      </Card>
    </Section>
  );

  const side = (
    <View style={styles.gap}>
      <Section title={t('dashboard.admin.quickActions')}>
        <View style={styles.actions}>
          <Button mode="contained" icon="plus" onPress={() => router.push('/items/new')} style={styles.action}>
            {t('dashboard.admin.newItem')}
          </Button>
          <Button
            mode="contained-tonal"
            icon="view-grid-outline"
            onPress={() => router.navigate('/explore')}
            style={styles.action}>
            {t('dashboard.admin.manageCatalog')}
          </Button>
        </View>
      </Section>
      <Section title={t('dashboard.admin.byCategory')}>
        <Card mode="elevated">
          <Card.Content style={styles.gap}>
            {stats.byCategory.map((c) => (
              <View key={c.category} style={styles.bar}>
                <View style={styles.barLabel}>
                  <Text variant="bodyMedium">{t(`items.categories.${c.category}`)}</Text>
                  <Text variant="labelLarge">{c.count}</Text>
                </View>
                <ProgressBar progress={c.count / maxCategory} color={colors.primary} style={styles.progress} />
              </View>
            ))}
          </Card.Content>
        </Card>
      </Section>
    </View>
  );

  return (
    <Screen width="wide">
      <Greeting subtitle={t('dashboard.admin.subtitle')} />
      <View style={styles.kpis}>
        {kpis.map((k, i) => (
          <FadeInView key={k.label} index={i} style={[styles.kpi, isWide && styles.kpiWide]}>
            <StatCard {...k} />
          </FadeInView>
        ))}
      </View>
      <View style={[styles.gap, isWide && styles.columns]}>
        <View style={isWide && styles.main}>{lowStock}</View>
        <View style={isWide && styles.flex}>{side}</View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  main: { flex: 1.4 },
  gap: { gap: Spacing.lg },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.xl },
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  kpi: { flexBasis: '46%', flexGrow: 1 },
  kpiWide: { flexBasis: '22%' },
  thumb: { width: 44, height: 44, borderRadius: 8, marginLeft: Spacing.md },
  stockLeft: { alignSelf: 'center', fontWeight: '700' },
  actions: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  action: { flexGrow: 1, flexBasis: 180 },
  bar: { gap: Spacing.xs },
  barLabel: { flexDirection: 'row', justifyContent: 'space-between' },
  progress: { height: 8, borderRadius: 4 },
});
