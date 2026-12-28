import { groupByDay, inDateRange, type StoredEvent } from '..';

const time = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute).getTime();
const now = time(28, 12);

describe('inDateRange', () => {
  it('uses calendar days, not the last 24 hours', () => {
    expect(inDateRange(time(28, 0), 'today', now)).toBe(true);
    expect(inDateRange(time(27, 23, 59), 'today', now)).toBe(false);
    expect(inDateRange(time(27, 23, 59), 'yesterday', now)).toBe(true);
    expect(inDateRange(time(28, 0), 'yesterday', now)).toBe(false);
  });

  it('includes both ends of a custom range', () => {
    const range = { from: '2026-12-10', to: '2026-12-12' };
    expect(inDateRange(time(10, 0), range, now)).toBe(true);
    expect(inDateRange(time(12, 23, 59), range, now)).toBe(true);
    expect(inDateRange(time(13, 0), range, now)).toBe(false);
    expect(inDateRange(time(11, 0), { from: '2026-12-10' }, now)).toBe(false);
  });

  it('includes today in the last 7 and 30 days', () => {
    expect(inDateRange(time(22, 0), 'last7', now)).toBe(true);
    expect(inDateRange(time(21, 23, 59), 'last7', now)).toBe(false);
    expect(inDateRange(now, 'last30', now)).toBe(true);
    expect(inDateRange(new Date(2026, 10, 28).getTime(), 'last30', now)).toBe(false);
    expect(inDateRange(0, 'all', now)).toBe(true);
  });
});

it('groups events by day keeping their order', () => {
  const event = (id: string, at: number): StoredEvent => ({
    type: 'product_viewed',
    productId: 'a',
    productName: 'Drive A',
    id,
    visitorId: 'v',
    at,
  });
  const days = groupByDay([event('3', now), event('2', time(28, 1)), event('1', time(27, 9))]);
  expect(days.map((d) => [d.day, d.data.map((e) => e.id)])).toEqual([
    ['2026-12-28', ['3', '2']],
    ['2026-12-27', ['1']],
  ]);
});
