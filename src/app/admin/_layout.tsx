import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ADMIN_TABS, tabIcon, useTabScreenOptions, WideTabBar } from '@/components/navigation';
import { useResponsive } from '@/hooks/use-responsive';

/** ADMIN AREA: its own tabs. The store (catalog, cart, checkout) is for shoppers only. */
export default function AdminLayout() {
  const { t } = useTranslation();
  const { isWide } = useResponsive();
  const screenOptions = useTabScreenOptions();
  return (
    <Tabs tabBar={isWide ? (props) => <WideTabBar {...props} /> : undefined} screenOptions={screenOptions}>
      {ADMIN_TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{ title: t(tab.labelKey), tabBarIcon: tabIcon(tab.icon, tab.activeIcon) }}
        />
      ))}
    </Tabs>
  );
}
