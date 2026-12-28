/**
 * ROLES & PERMISSIONS: the single place that decides who can do what.
 * - Screens, tabs and routes ask for a PERMISSION (`can('items.manage')`), never for a role,
 *   so changing who can do something is a one-line edit here.
 * - Add a role: add it to ROLES (+ i18n `roles.<role>`), then list it in the permissions it gets.
 * - Add a permission: add a key below with the roles that have it; use it with
 *   `useAccess().can(...)`, `<Can permission="...">`, a `Tabs/Stack.Protected` guard or `tabHref`.
 * The client only hides UI: a real backend MUST enforce the same rules (e.g. Supabase RLS).
 */
export const ROLES = {
  admin: { icon: 'shield-crown-outline' },
  customer: { icon: 'account-outline' },
} as const;

export type Role = keyof typeof ROLES;

/** Role for new sign-ups and for stored users created before roles existed. */
export const DEFAULT_ROLE: Role = 'customer';

export const PERMISSIONS = {
  /** admin dashboard on Home (inventory KPIs) */
  'dashboard.admin': ['admin'],
  /** create / edit / delete items, see hidden ones */
  'items.manage': ['admin'],
  /** cart tab, add to cart, checkout */
  'cart.use': ['customer'],
  /** favorites (heart) */
  'favorites.use': ['customer'],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export const isRole = (value: unknown): value is Role => typeof value === 'string' && value in ROLES;

export const can = (role: Role | null | undefined, permission: Permission): boolean =>
  !!role && (PERMISSIONS[permission] as readonly Role[]).includes(role);
