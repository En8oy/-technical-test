import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { InstallButton } from '@/components/install';
import { BrandTag } from '@/components/brand-tag';
import { Logo } from '@/components/logo';
import { tabIcon, useTabScreenOptions, WideTabBar } from '@/components/navigation';
import { Spacing } from '@/constants/theme';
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
          headerRight: () => <InstallButton iconOnly />, // no room for the text beside the brand
          headerTitle: () => (
            <View style={styles.brand}>
              <Logo size={30} withName />
              <BrandTag />
            </View>
          ),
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

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
});
