import type { BottomTabBarProps } from 'expo-router/tabs';

/**
 * Tabs to draw in custom tab bars. `href: null` (used to hide tabs a role can't access)
 * becomes `tabBarItemStyle: { display: 'none' }` in Expo Router, so skip those routes.
 * `index` is the route's position in navigation state (for navigateToTab / focus checks).
 */
export function visibleTabs({ state, descriptors }: Pick<BottomTabBarProps, 'state' | 'descriptors'>) {
  return state.routes
    .map((route, index) => ({ route, index, options: descriptors[route.key].options }))
    .filter(({ options }) => (options.tabBarItemStyle as { display?: string } | undefined)?.display !== 'none');
}
