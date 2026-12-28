import { ABANDONED_AFTER_MS, computeStats, type AnalyticsEvent, type OfferRef, type StoredEvent } from '..';

const MINUTE = 60_000;
const line = { productId: 'b', productName: 'Drive B', qty: 2, price: 100 };
const cart: AnalyticsEvent = { type: 'cart_updated', lines: [line], units: 2, total: 200 };
const emptyCart: AnalyticsEvent = { type: 'cart_updated', lines: [], units: 0, total: 0 };
const order: AnalyticsEvent = { type: 'order_placed', orderId: 'o1', lines: [line], units: 2, total: 200 };
const offer: OfferRef = {
  kind: 'upgrade',
  fromProductId: 'a',
  fromProductName: 'Drive A',
  toProductId: 'b',
  toProductName: 'Drive B',
  placement: 'cart',
};

const at = (minutes: number, event: AnalyticsEvent, visitorId = 'v1'): StoredEvent => ({
  ...event,
  id: `${visitorId}-${minutes}-${event.type}`,
  visitorId,
  at: minutes * MINUTE,
});

describe('computeStats', () => {
  it('adds up clicks, views, time and units sold per product', () => {
    const ref = { productId: 'b', productName: 'Drive B' };
    const { products } = computeStats(
      [
        at(0, { type: 'product_clicked', ...ref }),
        at(1, { type: 'product_viewed', ...ref }),
        at(2, { type: 'product_time', seconds: 20, ...ref }),
        at(3, { type: 'product_time', seconds: 15, ...ref }),
        at(4, order),
      ],
      5 * MINUTE,
    );
    expect(products).toEqual([{ productId: 'b', name: 'Drive B', clicks: 1, views: 1, seconds: 35, sold: 2 }]);
  });

  it('counts a cart as abandoned only after the inactivity limit', () => {
    expect(computeStats([at(0, cart)], ABANDONED_AFTER_MS - 1).abandoned).toHaveLength(0);
    expect(computeStats([at(0, cart)], ABANDONED_AFTER_MS).abandoned).toMatchObject([{ total: 200, units: 2 }]);
  });

  it('does not count carts that were ordered or emptied in time', () => {
    expect(computeStats([at(0, cart), at(5, order)], 500 * MINUTE).abandoned).toHaveLength(0);
    expect(computeStats([at(0, cart), at(5, emptyCart)], 500 * MINUTE).abandoned).toHaveLength(0);
  });

  it('moves an abandoned cart to recovered when it is ordered later', () => {
    const stats = computeStats([at(0, cart), at(90, order)], 500 * MINUTE);
    expect(stats.abandoned).toHaveLength(0);
    expect(stats.recovered).toBe(1);
  });

  it('attributes revenue to accepted offers, only for the order that follows', () => {
    const stats = computeStats(
      [
        at(0, { type: 'offer_shown', ...offer }),
        at(1, { type: 'offer_accepted', ...offer }),
        at(2, order),
        at(3, { ...order, orderId: 'o2' }),
      ],
      4 * MINUTE,
    );
    expect(stats).toMatchObject({ orders: 2, revenue: 400, offerRevenue: 200 });
    expect(stats.offers).toMatchObject([{ shown: 1, opened: 0, accepted: 1 }]);
  });

  it('counts visitors, not events, in the funnel', () => {
    const view: AnalyticsEvent = { type: 'product_viewed', productId: 'b', productName: 'Drive B' };
    const { funnel, visitors } = computeStats(
      [at(0, view), at(1, view), at(2, cart, 'v2'), at(3, order, 'v3')],
      4 * MINUTE,
    );
    expect(visitors).toBe(3);
    expect(funnel).toEqual({ viewed: 3, addedToCart: 2, ordered: 1 });
  });
});
