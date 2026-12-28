import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { InstallButton } from '@/components/install';
import { Logo } from '@/components/logo';
import { tabIcon, useTabScreenOptions, WideTabBar } from '@/components/navigation';
import { useCart } from '@/hooks/use-cart';
import { useResponsive } from '@/hooks/use-responsive';

export default function TabsLayout() {
  const { t } = useTranslation();
  const { isWide } = useResponsive();
  const { count } = useCart();
  const screenOptions = useTabScreenOptions();
  return (
    <Tabs
      // Phones: default bottom tab bar. Tablet/desktop: sidebar or top bar (brand.navigation.wide).
      tabBar={isWide ? (props) => <WideTabBar {...props} /> : undefined}
      screenOptions={{ ...screenOptions, headerRight: () => <InstallButton /> }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.catalog'),
          headerTitle: () => <Logo size={30} withName />,
          tabBarIcon: tabIcon('storefront-outline', 'storefront'),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: t('nav.cart'),
          tabBarIcon: tabIcon('cart-outline', 'cart'),
          tabBarBadge: count ? (count > 99 ? '99+' : count) : undefined,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('nav.profile'),
          tabBarIcon: tabIcon('account-outline', 'account'),
        }}
      />
    </Tabs>
  );
}
