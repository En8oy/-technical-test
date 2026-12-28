import type { BottomTabBarProps } from 'expo-router/tabs';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { InstallButton } from '@/components/install';
import { Logo } from '@/components/logo';
import { brand } from '@/config/brand';
import { Radius, Spacing } from '@/constants/theme';
import { isAdmin } from '@/data/auth';
import { useAppStore } from '@/data/store';
import { ContentWidth, useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';

import { useHeaderPalette } from '../palette';
import { visibleTabs } from '../visible-tabs';
import { TopTabs, type TopTab } from './top-tabs';
import { UserMenu } from './user-menu';

type TopBarProps = {
  tabs: TopTab[];
  /** -1 when the current screen isn't one of the tabs */
  activeIndex: number;
  /** Tablet: hides the brand name and the user's first name to make room for the tabs. */
  compact?: boolean;
};

/**
 * Tab navigator bar for tablet/desktop (alternative to AppSidebar, chosen with
 * `brand.navigation.wide = 'header'`). Screens outside the tabs show the same bar with StackTopBar.
 */
export function AppTopBar({
  state,
  descriptors,
  navigateToTab,
  compact,
}: BottomTabBarProps & Pick<TopBarProps, 'compact'>) {
  const palette = useHeaderPalette();
  const visible = visibleTabs({ state, descriptors });
  const tabs: TopTab[] = visible.map(({ route, index, options }) => {
    const focused = state.index === index;
    return {
      key: route.name, // route.key can change on first visit, which would remount the item
      label: typeof options.title === 'string' ? options.title : route.name,
      badge: options.tabBarBadge,
      onPress: () => navigateToTab(route.key),
      icon: options.tabBarIcon?.({ focused, color: focused ? palette.activeFg : palette.muted, size: 20 }),
    };
  });
  return <TopBar tabs={tabs} activeIndex={visible.findIndex((v) => v.index === state.index)} compact={compact} />;
}

/** Brand, tabs with a sliding underline, theme toggle and account. Look: `brand.header`. */
export function TopBar({ tabs, activeIndex, compact }: TopBarProps) {
  const { t } = useTranslation();
  const palette = useHeaderPalette();
  const { isDark } = useTheme();
  const { setThemeMode, user } = useAppStore();
  const { gutter } = useResponsive();

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{
        backgroundColor: palette.bg,
        borderBottomColor: palette.border,
        borderBottomWidth: StyleSheet.hairlineWidth,
      }}>
      <View
        style={[styles.inner, { height: brand.header.height, maxWidth: ContentWidth.wide, paddingHorizontal: gutter }]}>
        <View style={styles.brand}>
          <Logo size={34} inverted={brand.header.variant === 'primary'} />
          {compact ? null : (
            <Text variant="titleMedium" numberOfLines={1} style={[styles.brandName, { color: palette.fg }]}>
              {brand.name}
            </Text>
          )}
          {isAdmin(user) ? (
            <Text
              variant="labelMedium"
              style={[styles.role, { color: palette.activeFg, borderColor: palette.activeFg }]}>
              {t('admin.badge')}
            </Text>
          ) : null}
        </View>
        <View style={styles.tabs}>
          <TopTabs tabs={tabs} activeIndex={activeIndex} compact={compact} />
        </View>
        <View style={styles.actions}>
          {isAdmin(user) ? null : <InstallButton iconOnly={compact} color={palette.activeFg} />}
          <IconButton
            icon={isDark ? 'white-balance-sunny' : 'weather-night'}
            size={20}
            iconColor={palette.muted}
            onPress={() => setThemeMode(isDark ? 'light' : 'dark')}
            accessibilityLabel={t('nav.toggleTheme')}
          />
          <UserMenu compact={compact} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  inner: { width: '100%', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: Spacing.lg },
  brand: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  brandName: { fontWeight: '800' },
  role: { borderWidth: 1, borderRadius: Radius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  tabs: { flex: 1, alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
});
