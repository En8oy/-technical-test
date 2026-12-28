/**
 * TRACKER: gives every guest an anonymous id, keeps the events on the device (admin panel) and forwards them
 * to a remote service. It never throws and never blocks the UI: losing an event is better than losing a sale.
 */
import { logger } from '@/lib/logger';

import { type AnalyticsEvent, type OfferRef, type StoredEvent } from './events';

/** The oldest events are dropped first, so storage can't grow forever */
export const MAX_EVENTS = 3000;
const VISITOR_KEY = 'analytics.visitor';
const EVENTS_KEY = 'analytics.events';

type Storage = {
  get: <T>(key: string, fallback: T) => Promise<T>;
  set: <T>(key: string, value: T) => Promise<void>;
};
type Options = { storage: Storage; send?: (event: StoredEvent) => Promise<void>; now?: () => number };

const randomId = () =>
  [Date.now().toString(36), ...Array.from({ length: 2 }, () => Math.random().toString(36).slice(2, 12))].join('-');

export function createTracker({ storage, send, now = Date.now }: Options) {
  /** undefined until the session is known: the admin's own browsing must not count as a shopper */
  let enabled: boolean | undefined;
  let waiting: { event: AnalyticsEvent; at: number }[] = [];
  let visitor: Promise<string> | undefined;
  let queue: Promise<void> = Promise.resolve();
  const openedOffers = new Map<string, OfferRef>();
  const listeners = new Set<() => void>();

  const loadVisitor = async () => {
    const saved = await storage.get<string | null>(VISITOR_KEY, null);
    if (saved) return saved;
    const created = randomId();
    await storage.set(VISITOR_KEY, created);
    return created;
  };

  /** One write at a time, always over the latest stored list */
  const enqueue = (work: () => Promise<void>) => {
    queue = queue.then(work).catch((error) => logger.warn('analytics', error));
    return queue;
  };

  const record = (event: AnalyticsEvent, at: number) =>
    enqueue(async () => {
      const visitorId = await (visitor ??= loadVisitor());
      const stored: StoredEvent = { ...event, id: randomId(), visitorId, at };
      send?.(stored).catch((error) => logger.debug('analytics not sent', error));
      const events = await storage.get<StoredEvent[]>(EVENTS_KEY, []);
      await storage.set(EVENTS_KEY, [...events, stored].slice(-MAX_EVENTS));
      listeners.forEach((listener) => listener());
    });

  function track(event: AnalyticsEvent) {
    if (enabled === false) return;
    if (event.type === 'offer_opened') openedOffers.set(event.toProductId, event);
    if (event.type === 'offer_accepted') openedOffers.delete(event.toProductId);
    if (enabled === undefined) waiting.push({ event, at: now() });
    else record(event, now());
  }

  return {
    track,
    setEnabled: (next: boolean) => {
      enabled = next;
      const pending = waiting;
      waiting = [];
      if (next) pending.forEach(({ event, at }) => record(event, at));
      else openedOffers.clear();
    },
    /** A product reached the cart: if the shopper got to it through an offer, the offer worked. */
    acceptOpenedOffer: (productId: string) => {
      const offer = openedOffers.get(productId);
      if (offer) track({ ...offer, type: 'offer_accepted' });
    },
    getEvents: async () => {
      await queue;
      return storage.get<StoredEvent[]>(EVENTS_KEY, []);
    },
    clear: () =>
      enqueue(async () => {
        await storage.set(EVENTS_KEY, []);
        listeners.forEach((listener) => listener());
      }),
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
