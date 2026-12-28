import type { ReactNode } from 'react';

import type { Permission } from '@/config/access';
import { useAccess } from '@/hooks/use-access';

/** Renders children only with the permission: `<Can permission="items.manage"><EditButton /></Can>` */
export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return <>{useAccess().can(permission) ? children : fallback}</>;
}
