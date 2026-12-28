import { useEffect } from 'react';

import { analytics, computeStats } from '@/data/analytics';
import { useAsync } from '@/hooks/use-async';

/** Stats of this device, updated as events arrive. */
export function useShopperStats() {
  const state = useAsync(async () => computeStats(await analytics.getEvents(), Date.now()));
  const { refresh } = state;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `refresh` always runs the latest function
  useEffect(() => analytics.subscribe(() => refresh()), []);
  return state;
}
