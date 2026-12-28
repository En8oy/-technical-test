import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/logo';
import { WideTabBar, wideTabBarPosition } from '@/components/navigation';
import { useCart } from '@/hooks/use-cart';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

function icon(name: IconName, active: IconName) {
  function TabIcon({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <MaterialCommunityIcons name={focused ? active : name} color={color as string} size={size} />;
  }
  return TabIcon;
}

/** The default height cuts the labels on web */
const TAB_BAR_HEIGHT = 60;

export default function TabsLayout() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const { count } = useCart();
  const { bottom } = useSafeAreaInsets();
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
          height: TAB_BAR_HEIGHT + bottom,
        },
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '700' },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.catalog'),
          headerTitle: () => <Logo size={30} withName />,
          tabBarIcon: icon('storefront-outline', 'storefront'),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: t('nav.cart'),
          tabBarIcon: icon('cart-outline', 'cart'),
          tabBarBadge: count ? (count > 99 ? '99+' : count) : undefined,
        }}
      />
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
