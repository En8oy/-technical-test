/** ADMIN TABS: one list for the admin tab navigator and for the header of the screens outside it. */
export const ADMIN_TABS = [
  { name: 'index', href: '/admin', labelKey: 'admin.nav.stats', icon: 'chart-box-outline', activeIcon: 'chart-box' },
  {
    name: 'products',
    href: '/admin/products',
    labelKey: 'admin.nav.products',
    icon: 'package-variant-closed',
    activeIcon: 'package-variant',
  },
  {
    name: 'events',
    href: '/admin/events',
    labelKey: 'admin.nav.events',
    icon: 'timeline-clock-outline',
    activeIcon: 'timeline-clock',
  },
  {
    name: 'profile',
    href: '/admin/profile',
    labelKey: 'nav.profile',
    icon: 'account-outline',
    activeIcon: 'account',
  },
] as const;
