import { useEffect, useSyncExternalStore } from 'react';

import { catalog } from '@/data/catalog';

/** The whole catalog and its loading status. The first component that uses it starts the download. */
export function useCatalog() {
  const state = useSyncExternalStore(catalog.subscribe, catalog.getState, catalog.getState);
  useEffect(() => catalog.ensureLoaded(), []);
  return { ...state, reload: catalog.reload };
}
