import type { BottomTabBarProps } from 'expo-router/tabs';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Icon, IconButton, Text } from 'react-native-paper';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Logo } from '@/components/logo';
import { FadeInView } from '@/components/motion';
import { brand } from '@/config/brand';
import { Motion, Spacing } from '@/constants/theme';
import { usePersistedState } from '@/hooks/use-persisted-state';

import { visibleTabs } from '../visible-tabs';
import { NavList, type NavEntry } from './nav-list';
import { useSidebarPalette } from '../palette';
import { SidebarUserCard } from './user-card';

const RAIL_WIDTH = 80;

type Props = BottomTabBarProps & {
  /** Tablet: always an icon-only rail (no toggle). Desktop: full sidebar the user can collapse. */
  rail?: boolean;
};

/**
 * Tab bar for tablet/desktop: brand header, tabs, secondary links and user card.
 * Look and content are configured in brand.ts (`brand.sidebar`). Collapsing animates the width.
 */
export function AppSidebar({ state, descriptors, navigateToTab, rail }: Props) {
  const { t } = useTranslation();
  const palette = useSidebarPalette();
  const [userCollapsed, setUserCollapsed] = usePersistedState('sidebar.collapsed', false);
  const collapsed = rail || userCollapsed;

  const target = collapsed ? RAIL_WIDTH : brand.sidebar.width;
  const width = useSharedValue(target);
  const widthStyle = useAnimatedStyle(() => ({ width: width.get() }));
  useEffect(() => {
    width.set(withTiming(target, { duration: Motion.normal }));
  }, [target, width]);

  const visible = visibleTabs({ state, descriptors });
  const tabs: NavEntry[] = visible.map(({ route, index, options }) => {
    const focused = state.index === index;
    return {
      key: route.name, // route.key can change on first visit, which would remount the item
      label: typeof options.title === 'string' ? options.title : route.name,
      badge: options.tabBarBadge,
      onPress: () => navigateToTab(route.key),
      icon: options.tabBarIcon?.({ focused, color: focused ? palette.activeFg : palette.muted, size: 22 }),
    };
  });
  const links: NavEntry[] = brand.navigation.links.map((l) => ({
    key: l.href,
    label: t(l.labelKey),
    onPress: () => router.push(l.href),
    icon: <Icon source={l.icon} size={22} color={palette.muted} />,
  }));

  const toggle = rail ? null : (
    <IconButton
      icon={collapsed ? 'chevron-double-right' : 'chevron-double-left'}
      size={20}
      iconColor={palette.muted}
      onPress={() => setUserCollapsed(!userCollapsed)}
      accessibilityLabel={t(collapsed ? 'nav.expandSidebar' : 'nav.collapseSidebar')}
    />
  );

  return (
    <Animated.View style={[styles.root, { backgroundColor: palette.bg, borderRightColor: palette.border }, widthStyle]}>
      <SafeAreaView edges={['top', 'bottom', 'left']} style={styles.inner}>
        <View style={[styles.header, collapsed && styles.headerCollapsed]}>
          <Logo size={collapsed ? 40 : 36} inverted={brand.sidebar.variant === 'primary'} />
          {collapsed ? null : (
            <FadeInView offset={0} delay={80} style={styles.flex}>
              <Text variant="titleMedium" numberOfLines={1} style={[styles.brandName, { color: palette.fg }]}>
                {brand.name}
              </Text>
            </FadeInView>
          )}
          {toggle}
        </View>

        {collapsed ? null : <SectionLabel text={t('nav.menu')} color={palette.muted} />}
        <View style={styles.nav}>
          <NavList items={tabs} activeIndex={visible.findIndex((v) => v.index === state.index)} collapsed={collapsed} />
        </View>

        {links.length ? (
          <View style={styles.links}>
            {collapsed ? null : <SectionLabel text={t('nav.more')} color={palette.muted} />}
            <NavList items={links} collapsed={collapsed} />
          </View>
        ) : null}

        {brand.sidebar.showUserCard ? <SidebarUserCard collapsed={collapsed} /> : null}
      </SafeAreaView>
    </Animated.View>
  );
}

function SectionLabel({ text, color }: { text: string; color: string }) {
  return (
    <Text variant="labelSmall" numberOfLines={1} style={[styles.sectionLabel, { color }]}>
      {text.toUpperCase()}
    </Text>
  );
}

const styles = StyleSheet.create({
  root: { borderRightWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  inner: { flex: 1, paddingHorizontal: Spacing.md, paddingVertical: Spacing.lg },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  headerCollapsed: { flexDirection: 'column', paddingHorizontal: 0, gap: Spacing.xs },
  brandName: { fontWeight: '800' },
  sectionLabel: { paddingHorizontal: Spacing.md, marginBottom: Spacing.sm, letterSpacing: 0.8 },
  nav: { flex: 1 },
  links: { marginBottom: Spacing.md },
});
