import { can as canRole, DEFAULT_ROLE, isRole, type Permission, type Role } from '@/config/access';
import { useAppStore } from '@/data/store';

/**
 * Current user's role and permission checks:
 *   const { can, role } = useAccess();  if (can('items.manage')) …
 * Sessions saved before roles existed fall back to DEFAULT_ROLE.
 */
export function useAccess() {
  const { user } = useAppStore();
  const role: Role | null = user ? (isRole(user.role) ? user.role : DEFAULT_ROLE) : null;
  return {
    role,
    can: (permission: Permission) => canRole(role, permission),
    is: (r: Role) => role === r,
  };
}
