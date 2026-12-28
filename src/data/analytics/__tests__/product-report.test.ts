import { productReport, type AnalyticsEvent, type StoredEvent } from '..';

const line = (productId: string, qty: number) => ({ productId, productName: `Drive ${productId}`, qty, price: 100 });
const at = (minutes: number, visitorId: string, event: AnalyticsEvent): StoredEvent => ({
  ...event,
  id: `${visitorId}-${minutes}`,
  visitorId,
  at: minutes * 60_000,
});
const view = (id: string): AnalyticsEvent => ({ type: 'product_viewed', productId: id, productName: `Drive ${id}` });

const events = [
  at(0, 'v1', view('a')),
  at(1, 'v1', { type: 'cart_updated', lines: [line('a', 1), line('b', 1)], units: 2, total: 200 }),
  at(2, 'v2', view('a')),
  at(3, 'v2', { type: 'order_placed', orderId: 'o1', lines: [line('a', 2), line('b', 1)], units: 3, total: 300 }),
  at(4, 'v3', view('b')),
  at(5, 'v3', {
    type: 'offer_shown',
    kind: 'upgrade',
    fromProductId: 'b',
    fromProductName: 'Drive b',
    toProductId: 'a',
    toProductName: 'Drive a',
    placement: 'product',
  }),
];

describe('productReport', () => {
  it('only counts what happened with that product', () => {
    const report = productReport(events, 'a', 100 * 60_000);
    expect(report.stats).toMatchObject({ views: 2, sold: 2 });
    expect(report.revenue).toBe(200);
    expect(report.funnel).toEqual({ interested: 2, addedToCart: 2, ordered: 1 });
    expect(report.suggested).toHaveLength(1);
    expect(report.alternatives).toHaveLength(0);
    expect(report.abandoned).toHaveLength(1);
    expect(report.events.map((e) => e.id)).toEqual(['v3-5', 'v2-3', 'v2-2', 'v1-1', 'v1-0']);
  });

  it('gives zeros for a product nobody has seen', () => {
    const report = productReport(events, 'z', 0);
    expect(report.stats.views).toBe(0);
    expect(report.funnel.interested).toBe(0);
    expect(report.events).toEqual([]);
  });
});
