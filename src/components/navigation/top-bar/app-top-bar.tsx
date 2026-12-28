import type { BottomTabBarProps } from 'expo-router/tabs';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Logo } from '@/components/logo';
import { brand } from '@/config/brand';
import { Spacing } from '@/constants/theme';
import { useAppStore } from '@/data/store';
import { ContentWidth, useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';

import { useHeaderPalette } from '../palette';
import { visibleTabs } from '../visible-tabs';
import { TopTabs, type TopTab } from './top-tabs';
import { UserMenu } from './user-menu';

type Props = BottomTabBarProps & {
  /** Tablet: hides the brand name and the user's first name to make room for the tabs. */
  compact?: boolean;
};

/**
 * Horizontal tab bar for tablet/desktop (alternative to AppSidebar, chosen with
 * `brand.navigation.wide = 'header'`): brand, tabs with a sliding underline, theme toggle and
 * user menu. Aligned with the page content width. Look: `brand.header`.
 */
export function AppTopBar({ state, descriptors, navigateToTab, compact }: Props) {
  const { t } = useTranslation();
  const palette = useHeaderPalette();
  const { isDark } = useTheme();
  const { setThemeMode } = useAppStore();
  const { gutter } = useResponsive();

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
        </View>
        <View style={styles.tabs}>
          <TopTabs tabs={tabs} activeIndex={visible.findIndex((v) => v.index === state.index)} compact={compact} />
        </View>
        <View style={styles.actions}>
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
  tabs: { flex: 1, alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
});
