/**
 * ANALYTICS EVENTS: everything the store measures. Names travel with the ids because the ids are hashes:
 * without the name, a report in PostHog would be unreadable.
 */
import type { CartLine, Order } from '@/data/cart';
import type { Product } from '@/data/product';

export type ProductRef = { productId: string; productName: string };
export type LineRef = ProductRef & { qty: number; price: number };

export type OfferKind = 'upgrade' | 'cheaper' | 'alternative';
/** Offers have no id of their own: they are identified by their kind and the two products. */
export type OfferRef = {
  kind: OfferKind;
  fromProductId: string;
  fromProductName: string;
  toProductId: string;
  toProductName: string;
  placement: 'product' | 'cart';
};

export type AnalyticsEvent =
  /** Opened from a product card */
  | ({ type: 'product_clicked' } & ProductRef)
  | ({ type: 'product_viewed' } & ProductRef)
  /** Time with the detail on screen; the same visit can send several when the app goes to the background */
  | ({ type: 'product_time'; seconds: number } & ProductRef)
  | { type: 'cart_updated'; lines: LineRef[]; units: number; total: number }
  | ({ type: 'offer_shown' | 'offer_opened' | 'offer_accepted' } & OfferRef)
  | { type: 'order_placed'; orderId: string; lines: LineRef[]; units: number; total: number };

export type StoredEvent = AnalyticsEvent & { id: string; visitorId: string; at: number };

export const productRef = ({ id, name }: Pick<Product, 'id' | 'name'>): ProductRef => ({
  productId: id,
  productName: name,
});

const cartTotals = (cart: CartLine[]) => ({
  lines: cart.map((l): LineRef => ({ ...productRef(l), qty: l.qty, price: l.price })),
  units: cart.reduce((n, l) => n + l.qty, 0),
  total: cart.reduce((sum, l) => sum + l.price * l.qty, 0),
});

export const cartEvent = (cart: CartLine[]): AnalyticsEvent => ({ type: 'cart_updated', ...cartTotals(cart) });
export const orderEvent = (order: Order): AnalyticsEvent => ({
  type: 'order_placed',
  orderId: order.id,
  ...cartTotals(order.lines),
});

export const offerKey = (o: OfferRef) => [o.kind, o.fromProductId, o.toProductId].join(':');

export const EVENT_GROUPS = ['products', 'offers', 'orders'] as const;
export type EventGroup = (typeof EVENT_GROUPS)[number];

export function eventGroup({ type }: AnalyticsEvent): EventGroup {
  if (type === 'cart_updated' || type === 'order_placed') return 'orders';
  return type === 'offer_shown' || type === 'offer_opened' || type === 'offer_accepted' ? 'offers' : 'products';
}

/** Every product an event talks about, to filter the activity by product. */
export function eventProducts(event: AnalyticsEvent): ProductRef[] {
  switch (event.type) {
    case 'cart_updated':
    case 'order_placed':
      return event.lines;
    case 'offer_shown':
    case 'offer_opened':
    case 'offer_accepted':
      return [
        { productId: event.fromProductId, productName: event.fromProductName },
        { productId: event.toProductId, productName: event.toProductName },
      ];
    default:
      return [event];
  }
}
