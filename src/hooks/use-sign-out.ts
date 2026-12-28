import { router } from 'expo-router';

import { useAppStore } from '@/data/store';

/** Signs out and goes back to the catalog, from any screen. */
export function useSignOut() {
  const { signOut } = useAppStore();
  return () => {
    // First sign out: the store routes are closed to the admin until then
    signOut();
    router.dismissTo('/');
  };
}
