import type { AnalyticsEvent, OfferRef, StoredEvent } from '../events';
import { toPostHog } from '../posthog';
import { createTracker, MAX_EVENTS } from '../tracker';

const view: AnalyticsEvent = { type: 'product_viewed', productId: 'a', productName: 'Drive A' };
const offer: OfferRef = {
  kind: 'cheaper',
  fromProductId: 'a',
  fromProductName: 'Drive A',
  toProductId: 'b',
  toProductName: 'Drive B',
  placement: 'product',
};

function memoryStorage(initial: Record<string, unknown> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    get: async <T>(key: string, fallback: T) => (data.has(key) ? (data.get(key) as T) : fallback),
    set: async <T>(key: string, value: T) => {
      data.set(key, value);
    },
  };
}

describe('tracker', () => {
  it('keeps the same anonymous visitor between sessions', async () => {
    const storage = memoryStorage();
    for (let i = 0; i < 2; i++) {
      const tracker = createTracker({ storage });
      tracker.setEnabled(true);
      tracker.track(view);
      await tracker.getEvents();
    }
    const events = await createTracker({ storage }).getEvents();
    expect(events).toHaveLength(2);
    expect(events[0].visitorId).toBe(events[1].visitorId);
  });

  it('holds events until the session is known and drops them for the admin', async () => {
    const guest = createTracker({ storage: memoryStorage() });
    guest.track(view);
    expect(await guest.getEvents()).toHaveLength(0);
    guest.setEnabled(true);
    expect(await guest.getEvents()).toHaveLength(1);

    const admin = createTracker({ storage: memoryStorage() });
    admin.track(view);
    admin.setEnabled(false);
    admin.track(view);
    expect(await admin.getEvents()).toHaveLength(0);
  });

  it('accepts an opened offer once, when its product reaches the cart', async () => {
    const tracker = createTracker({ storage: memoryStorage() });
    tracker.setEnabled(true);
    tracker.acceptOpenedOffer('b');
    tracker.track({ type: 'offer_opened', ...offer });
    tracker.acceptOpenedOffer('b');
    tracker.acceptOpenedOffer('b');
    expect((await tracker.getEvents()).map((e) => e.type)).toEqual(['offer_opened', 'offer_accepted']);
  });

  it('still saves events when the remote service fails', async () => {
    const tracker = createTracker({ storage: memoryStorage(), send: () => Promise.reject(new Error('blocked')) });
    tracker.setEnabled(true);
    tracker.track(view);
    expect(await tracker.getEvents()).toHaveLength(1);
  });

  it('drops the oldest events over the limit', async () => {
    const old = Array.from({ length: MAX_EVENTS }, (_, i) => ({ ...view, id: `${i}`, visitorId: 'v', at: i }));
    const tracker = createTracker({ storage: memoryStorage({ 'analytics.events': old }) });
    tracker.setEnabled(true);
    tracker.track(view);
    const events = await tracker.getEvents();
    expect(events).toHaveLength(MAX_EVENTS);
    expect(events[0].id).toBe('1');
  });
});

it('sends PostHog an anonymous event', () => {
  const event: StoredEvent = { ...view, id: 'e1', visitorId: 'v1', at: 0 };
  expect(toPostHog(event, 'phc_test')).toMatchObject({
    api_key: 'phc_test',
    event: 'product_viewed',
    distinct_id: 'v1',
    timestamp: '1970-01-01T00:00:00.000Z',
    properties: { productId: 'a', productName: 'Drive A', $process_person_profile: false },
  });
});
