import { useNavigationContainerRef } from 'expo-router';
import { useEffect } from 'react';

import { brand } from '@/config/brand';

/**
 * Web: keeps the browser tab title in sync with the focused screen's `title` option
 * ("Explore · My App"), so screens never touch document.title themselves.
 * Updates on every navigation; a cheap 1s check also catches titles set later
 * (e.g. Stack.Screen options after data loads, language changes), because the
 * navigation container emits no event for option changes.
 */
export function useDocumentTitle(ready: boolean) {
  const ref = useNavigationContainerRef();
  useEffect(() => {
    if (!ready) return;
    const apply = () => {
      const options = ref.isReady() ? (ref.getCurrentOptions() as { title?: unknown } | undefined) : undefined;
      const title = typeof options?.title === 'string' ? options.title : '';
      const next = title && title !== brand.name ? `${title} · ${brand.name}` : brand.name;
      if (document.title !== next) document.title = next;
    };
    apply();
    const unsubscribe = ref.addListener('state', apply);
    const timer = setInterval(apply, 1000);
    return () => {
      unsubscribe();
      clearInterval(timer);
    };
  }, [ready, ref]);
}
