import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import type { ColorValue } from 'react-native';

import { WideTabBar, wideTabBarPosition } from '@/components/navigation';
import { useAppStore } from '@/data/store';
import { useAccess } from '@/hooks/use-access';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

function icon(name: IconName, active: IconName) {
  function TabIcon({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <MaterialCommunityIcons name={focused ? active : name} color={color as string} size={size} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const { cartCount } = useAppStore();
  const { can } = useAccess();
  return (
    <Tabs
      // Phones: default bottom tab bar. Tablet/desktop: sidebar or top bar (brand.navigation.wide).
      tabBar={isWide ? (props) => <WideTabBar {...props} /> : undefined}
      screenOptions={{
        animation: 'fade', // cross-fade between tabs (all platforms)
        tabBarPosition: isWide ? wideTabBarPosition : 'bottom',
        // the top bar already shows where you are: no second header row under it
        headerShown: !(isWide && wideTabBarPosition === 'top'),
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '700' },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.home'),
          tabBarIcon: icon('home-outline', 'home'),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: t('nav.explore'),
          tabBarIcon: icon('compass-outline', 'compass'),
        }}
      />
      {/* Role-based tab: guard blocks the route, href: null hides the button (permissions: config/access.ts) */}
      <Tabs.Protected guard={can('cart.use')} redirectTo="index">
        <Tabs.Screen
          name="cart"
          options={{
            title: t('nav.cart'),
            tabBarIcon: icon('cart-outline', 'cart'),
            tabBarBadge: cartCount ? (cartCount > 99 ? '99+' : cartCount) : undefined,
            ...(can('cart.use') ? {} : { href: null }),
          }}
        />
      </Tabs.Protected>
      <Tabs.Screen
        name="profile"
        options={{
          title: t('nav.profile'),
          tabBarIcon: icon('account-outline', 'account'),
        }}
      />
    </Tabs>
  );
}
