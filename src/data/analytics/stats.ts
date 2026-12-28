/** STATS: turns the raw events into what the admin needs to decide. Pure functions. */
import { offerKey, type LineRef, type OfferRef, type StoredEvent } from './events';

/** A cart without activity for this long counts as abandoned */
export const ABANDONED_AFTER_MS = 30 * 60 * 1000;

export type ProductStats = {
  productId: string;
  name: string;
  clicks: number;
  views: number;
  seconds: number;
  /** Units bought */
  sold: number;
};
export const emptyProductStats = (productId: string, name: string): ProductStats => ({
  productId,
  name,
  clicks: 0,
  views: 0,
  seconds: 0,
  sold: 0,
});
export type OfferStats = OfferRef & { key: string; shown: number; opened: number; accepted: number };
export type AbandonedCart = { id: string; at: number; units: number; total: number; lines: LineRef[] };

export type Stats = {
  visitors: number;
  orders: number;
  revenue: number;
  /** Part of the revenue that comes from products accepted through an offer */
  offerRevenue: number;
  /** How many visitors reached each step */
  funnel: { viewed: number; addedToCart: number; ordered: number };
  products: ProductStats[];
  offers: OfferStats[];
  /** Not recovered yet, newest first */
  abandoned: AbandonedCart[];
  /** Abandoned carts that ended up in an order */
  recovered: number;
};

export function computeStats(events: StoredEvent[], now: number): Stats {
  const products = new Map<string, ProductStats>();
  const offers = new Map<string, OfferStats>();
  const visitors = new Map<string, StoredEvent[]>();
  const product = (productId: string, name: string) => {
    const found = products.get(productId) ?? emptyProductStats(productId, name);
    products.set(productId, found);
    return found;
  };

  for (const event of [...events].sort((a, b) => a.at - b.at)) {
    visitors.set(event.visitorId, [...(visitors.get(event.visitorId) ?? []), event]);
    switch (event.type) {
      case 'product_clicked':
        product(event.productId, event.productName).clicks++;
        break;
      case 'product_viewed':
        product(event.productId, event.productName).views++;
        break;
      case 'product_time':
        product(event.productId, event.productName).seconds += event.seconds;
        break;
      case 'order_placed':
        for (const line of event.lines) product(line.productId, line.productName).sold += line.qty;
        break;
      case 'offer_shown':
      case 'offer_opened':
      case 'offer_accepted': {
        const key = offerKey(event);
        const { kind, fromProductId, fromProductName, toProductId, toProductName, placement } = event;
        const ref = { kind, fromProductId, fromProductName, toProductId, toProductName, placement };
        const offer = offers.get(key) ?? { ...ref, key, shown: 0, opened: 0, accepted: 0 };
        offer[event.type === 'offer_shown' ? 'shown' : event.type === 'offer_opened' ? 'opened' : 'accepted']++;
        offers.set(key, offer);
        break;
      }
    }
  }

  const journeys = [...visitors.values()].map((list) => followVisitor(list, now));
  const orders = events.filter((e) => e.type === 'order_placed');
  return {
    visitors: visitors.size,
    orders: orders.length,
    revenue: orders.reduce((sum, o) => sum + o.total, 0),
    offerRevenue: journeys.reduce((sum, j) => sum + j.offerRevenue, 0),
    funnel: {
      viewed: journeys.filter((j) => j.viewed).length,
      addedToCart: journeys.filter((j) => j.added).length,
      ordered: journeys.filter((j) => j.ordered).length,
    },
    products: [...products.values()].sort((a, b) => b.views - a.views || b.clicks - a.clicks || b.seconds - a.seconds),
    offers: [...offers.values()].sort((a, b) => b.accepted - a.accepted || b.opened - a.opened || b.shown - a.shown),
    abandoned: journeys.flatMap((j) => j.abandoned).sort((a, b) => b.at - a.at),
    recovered: journeys.reduce((n, j) => n + j.recovered, 0),
  };
}

type CartEvent = Extract<StoredEvent, { type: 'cart_updated' }>;

/** Walks through one visitor's events in order: carts and accepted offers depend on what happened before. */
function followVisitor(events: StoredEvent[], now: number) {
  const abandoned: AbandonedCart[] = [];
  const accepted = new Set<string>();
  let cart: CartEvent | undefined;
  let left = false;
  let lastAt = 0;
  let recovered = 0;
  let offerRevenue = 0;

  const checkAbandoned = (at: number) => {
    if (cart && at - lastAt >= ABANDONED_AFTER_MS) left = true;
  };
  const closeCart = () => {
    if (cart && left)
      abandoned.push({ id: cart.id, at: lastAt, units: cart.units, total: cart.total, lines: cart.lines });
    cart = undefined;
    left = false;
  };

  for (const event of events) {
    checkAbandoned(event.at);
    if (event.type === 'offer_accepted') accepted.add(event.toProductId);
    if (event.type === 'cart_updated') {
      if (event.units > 0) cart = event;
      else closeCart();
    }
    if (event.type === 'order_placed') {
      if (left) recovered++;
      for (const line of event.lines) if (accepted.has(line.productId)) offerRevenue += line.price * line.qty;
      accepted.clear();
      cart = undefined;
      left = false;
    }
    lastAt = event.at;
  }
  checkAbandoned(now);
  closeCart();

  const has = (type: StoredEvent['type']) => events.some((e) => e.type === type);
  const ordered = has('order_placed');
  const added = ordered || events.some((e) => e.type === 'cart_updated' && e.units > 0);
  // The catalog can add to the cart without opening the detail: later steps imply the earlier ones
  return { viewed: added || has('product_viewed'), added, ordered, abandoned, recovered, offerRevenue };
}
