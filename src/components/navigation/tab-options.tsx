import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';

import { wideTabBarPosition } from './wide-tab-bar';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export function tabIcon(name: IconName, active: IconName) {
  function TabIcon({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <MaterialCommunityIcons name={focused ? active : name} color={color as string} size={size} />;
  }
  return TabIcon;
}

/** The default height cuts the labels on web */
const TAB_BAR_HEIGHT = 60;

/** Look shared by the store tabs and the admin tabs. */
export function useTabScreenOptions() {
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const { bottom } = useSafeAreaInsets();
  return {
    animation: 'fade', // cross-fade between tabs (all platforms)
    tabBarPosition: isWide ? wideTabBarPosition : 'bottom',
    // the top bar already shows where you are: no second header row under it
    headerShown: !(isWide && wideTabBarPosition === 'top'),
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.textMuted,
    tabBarStyle: {
      backgroundColor: colors.surface,
      borderTopColor: colors.border,
      height: TAB_BAR_HEIGHT + bottom,
    },
    headerStyle: { backgroundColor: colors.surface },
    headerTintColor: colors.text,
    headerShadowVisible: false,
    headerTitleStyle: { fontWeight: '700' },
  } as const;
}
