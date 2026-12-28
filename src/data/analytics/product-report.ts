/** PRODUCT REPORT: everything the events say about a single product. Pure functions. */
import { eventProducts, type StoredEvent } from './events';
import { computeStats, emptyProductStats, type AbandonedCart, type OfferStats, type ProductStats } from './stats';

export type ProductReport = {
  stats: ProductStats;
  revenue: number;
  /** Guests who reached each step with this product */
  funnel: { interested: number; addedToCart: number; ordered: number };
  /** Offers that suggest this product, and offers shown to people looking at it */
  suggested: OfferStats[];
  alternatives: OfferStats[];
  abandoned: AbandonedCart[];
  /** Newest first */
  events: StoredEvent[];
};

export function productReport(events: StoredEvent[], productId: string, now: number): ProductReport {
  const all = computeStats(events, now);
  const related = events.filter((e) => eventProducts(e).some((p) => p.productId === productId));
  const guests = (...types: StoredEvent['type'][]) =>
    new Set(related.filter((e) => types.includes(e.type)).map((e) => e.visitorId)).size;
  const lines = related.flatMap((e) =>
    e.type === 'order_placed' ? e.lines.filter((l) => l.productId === productId) : [],
  );

  return {
    stats: all.products.find((p) => p.productId === productId) ?? emptyProductStats(productId, ''),
    revenue: lines.reduce((sum, l) => sum + l.price * l.qty, 0),
    funnel: {
      interested: guests('product_clicked', 'product_viewed', 'cart_updated', 'order_placed'),
      addedToCart: guests('cart_updated', 'order_placed'),
      ordered: guests('order_placed'),
    },
    suggested: all.offers.filter((o) => o.toProductId === productId),
    alternatives: all.offers.filter((o) => o.fromProductId === productId),
    abandoned: all.abandoned.filter((cart) => cart.lines.some((l) => l.productId === productId)),
    events: related.reverse(),
  };
}
