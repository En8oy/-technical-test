import { AdminDashboard, CustomerHome } from '@/components/dashboards';
import { useAccess } from '@/hooks/use-access';

/**
 * HOME: one route, a different dashboard per role (permissions in src/config/access.ts).
 * Add a role-specific home by adding a permission and a component in components/dashboards.
 */
export default function HomeScreen() {
  const { can } = useAccess();
  return can('dashboard.admin') ? <AdminDashboard /> : <CustomerHome />;
}
