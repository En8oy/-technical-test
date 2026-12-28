/** DATE RANGES: filters and groups events by local calendar day. Pure functions. */
import { toISODate } from '@/lib/format';

import type { StoredEvent } from './events';

export const DATE_RANGES = ['all', 'today', 'yesterday', 'last7', 'last30'] as const;
export type DateRange = (typeof DATE_RANGES)[number];

/** Days before today where each range starts, and where it ends (not included) */
const DAYS: Record<Exclude<DateRange, 'all'>, { from: number; until: number }> = {
  today: { from: 0, until: -1 },
  yesterday: { from: 1, until: 0 },
  last7: { from: 6, until: -1 },
  last30: { from: 29, until: -1 },
};

/** Midnight some days ago. Uses the calendar, not 24 h blocks, so clock changes don't move the limit. */
function startOfDay(now: number, daysAgo: number) {
  const date = new Date(now);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - daysAgo).getTime();
}

export function inDateRange(at: number, range: DateRange, now: number): boolean {
  if (range === 'all') return true;
  const { from, until } = DAYS[range];
  return at >= startOfDay(now, from) && at < startOfDay(now, until);
}

export type EventDay = { day: string; data: StoredEvent[] };

/** Consecutive events of the same day together, in the order they come. `day` is 'YYYY-MM-DD'. */
export function groupByDay(events: StoredEvent[]): EventDay[] {
  const days = new Map<string, StoredEvent[]>();
  for (const event of events) {
    const day = toISODate(new Date(event.at));
    const list = days.get(day);
    if (list) list.push(event);
    else days.set(day, [event]);
  }
  return [...days].map(([day, data]) => ({ day, data }));
}
