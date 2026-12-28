import { useEffect } from 'react';

import { analytics, computeStats } from '@/data/analytics';
import { useAsync } from '@/hooks/use-async';

/** Events of this device and their stats, updated as events arrive. */
export function useShopperActivity() {
  const state = useAsync(async () => {
    const events = await analytics.getEvents();
    return { events, stats: computeStats(events, Date.now()) };
  });
  const { refresh } = state;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `refresh` always runs the latest function
  useEffect(() => analytics.subscribe(() => refresh()), []);
  return state;
}
