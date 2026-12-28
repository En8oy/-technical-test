import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';

import { ItemCard } from '@/components/items';
import { FadeInView, PressableScale } from '@/components/motion';
import { ErrorState, Screen, Section, SkeletonCard, SkeletonGroup } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { cartSubtotal } from '@/data/cart';
import { getFeaturedItems } from '@/data/dashboard';
import { useAppStore } from '@/data/store';
import { useAsync } from '@/hooks/use-async';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';
import { formatMoney } from '@/lib/format';

import { Greeting } from './greeting';

/** CUSTOMER HOME: hero, cart + favorites shortcuts and featured items. */
export function CustomerHome() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const { cart, cartCount, favorites } = useAppStore();
  const featured = useAsync(() => getFeaturedItems(isWide ? 4 : 8), [isWide, i18n.language]);

  const shortcuts = [
    {
      key: 'cart',
      icon: 'cart-outline',
      title: t('dashboard.customer.cart'),
      body: cartCount
        ? t('dashboard.customer.cartSummary', { count: cartCount, total: formatMoney(cartSubtotal(cart)) })
        : t('dashboard.customer.cartEmpty'),
      onPress: () => router.navigate('/cart'),
    },
    {
      key: 'favorites',
      icon: 'heart-outline',
      title: t('explore.favorites'),
      body: t('dashboard.customer.saved', { count: favorites.length }),
      onPress: () => router.navigate({ pathname: '/explore', params: { filter: 'favorites' } }),
    },
  ];

  const cards = featured.loading
    ? Array.from({ length: 4 }, (_, i) => (
        <SkeletonGroup key={i} style={isWide ? styles.gridCell : styles.scrollCell}>
          <SkeletonCard />
        </SkeletonGroup>
      ))
    : (featured.data ?? []).map((item, i) => (
        <FadeInView key={item.id} index={i} style={isWide ? styles.gridCell : styles.scrollCell}>
          <ItemCard item={item} />
        </FadeInView>
      ));

  return (
    <Screen width="wide">
      <Greeting />
      <FadeInView style={[styles.hero, { backgroundColor: colors.primary }]}>
        <View style={styles.heroText}>
          <Text variant="headlineSmall" style={[styles.bold, { color: colors.primaryText }]}>
            {t('dashboard.customer.heroTitle')}
          </Text>
          <Text variant="bodyMedium" style={{ color: colors.primaryText, opacity: 0.85 }}>
            {t('dashboard.customer.heroBody')}
          </Text>
        </View>
        <Button
          mode="contained"
          icon="compass-outline"
          buttonColor={colors.primaryText}
          textColor={colors.primary}
          onPress={() => router.navigate('/explore')}>
          {t('dashboard.customer.heroCta')}
        </Button>
      </FadeInView>

      <View style={styles.shortcuts}>
        {shortcuts.map((s, i) => (
          <FadeInView key={s.key} index={i + 1} style={styles.shortcutCell}>
            <PressableScale
              onPress={s.onPress}
              accessibilityRole="button"
              accessibilityLabel={s.title}
              style={[styles.shortcut, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.shortcutIcon, { backgroundColor: colors.primarySoft }]}>
                <Icon source={s.icon} size={22} color={colors.primary} />
              </View>
              <View style={styles.flex}>
                <Text variant="titleSmall" style={styles.bold}>
                  {s.title}
                </Text>
                <Text variant="bodySmall" numberOfLines={1} style={{ color: colors.textSecondary }}>
                  {s.body}
                </Text>
              </View>
              <Icon source="chevron-right" size={20} color={colors.textMuted} />
            </PressableScale>
          </FadeInView>
        ))}
      </View>

      <Section
        title={t('dashboard.customer.featured')}
        action={t('common.seeAll')}
        onAction={() => router.navigate('/explore')}>
        {featured.error ? (
          <ErrorState message={errorMessage(featured.error)} onRetry={featured.reload} />
        ) : isWide ? (
          <View style={styles.grid}>{cards}</View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {cards}
          </ScrollView>
        )}
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  hero: {
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroText: { flexBasis: 280, flexGrow: 1, gap: Spacing.xs },
  shortcuts: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  shortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  // two per row when there's room, stacked on narrow phones
  shortcutCell: { flexGrow: 1, flexBasis: 280 },
  shortcutIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', gap: Spacing.lg },
  gridCell: { flex: 1 },
  scroll: { gap: Spacing.md, paddingRight: Spacing.lg },
  scrollCell: { width: 260 },
});
