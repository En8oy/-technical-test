import type { BottomTabBarProps } from 'expo-router/tabs';

import { brand } from '@/config/brand';
import { useResponsive } from '@/hooks/use-responsive';

import { AppSidebar } from './sidebar';
import { AppTopBar } from './top-bar';

/** Where the wide tab bar sits, for `tabBarPosition`. */
export const wideTabBarPosition = brand.navigation.wide === 'header' ? 'top' : 'left';

/**
 * Tab bar for tablet/desktop, as configured in `brand.navigation.wide`:
 * 'sidebar' → AppSidebar (icon rail on tablet) · 'header' → AppTopBar (compact on tablet).
 */
export function WideTabBar(props: BottomTabBarProps) {
  const { isDesktop } = useResponsive();
  return brand.navigation.wide === 'header' ? (
    <AppTopBar {...props} compact={!isDesktop} />
  ) : (
    <AppSidebar {...props} rail={!isDesktop} />
  );
}
