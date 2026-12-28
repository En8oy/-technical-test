import type { BottomTabBarProps } from 'expo-router/tabs';

/** Minimal tab bar props (only what AppSidebar / AppTopBar read) for component tests. */
export function tabProps(navigateToTab = jest.fn(), badge?: number) {
  const routes = [
    { key: 'home-1', name: 'index', title: 'Home' },
    { key: 'explore-1', name: 'explore', title: 'Explore', badge },
  ];
  return {
    state: { index: 0, routes: routes.map(({ key, name }) => ({ key, name })) },
    descriptors: Object.fromEntries(routes.map((r) => [r.key, { options: { title: r.title, tabBarBadge: r.badge } }])),
    navigateToTab,
    emitter: {},
    insets: { top: 0, right: 0, bottom: 0, left: 0 },
  } as unknown as BottomTabBarProps;
}
