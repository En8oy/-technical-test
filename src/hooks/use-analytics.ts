import { useFocusEffect, useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { analytics, cartEvent, offerKey, orderEvent, productRef, track, type OfferRef } from '@/data/analytics';
import { isAdmin } from '@/data/auth';
import type { Product } from '@/data/product';
import { useAppStore } from '@/data/store';
import { useCatalog } from '@/hooks/use-catalog';

/** Root layout only: turns cart and order changes into events, so the store doesn't know about analytics. */
export function useStoreTracking() {
  const { hydrated, user, cart, lastOrder } = useAppStore();
  const admin = isAdmin(user);
  const previous = useRef<{ cart: typeof cart; orderId?: string } | null>(null);

  useEffect(() => {
    if (hydrated) analytics.setEnabled(!admin);
  }, [hydrated, admin]);

  useEffect(() => {
    if (!hydrated) return;
    const before = previous.current;
    previous.current = { cart, orderId: lastOrder?.id };
    if (!before) return; // restored from storage: nothing happened yet
    if (lastOrder && lastOrder.id !== before.orderId) {
      track(orderEvent(lastOrder)); // also empties the cart: one event is enough
      return;
    }
    if (cart === before.cart) return;
    cart.filter((l) => !before.cart.some((b) => b.id === l.id)).forEach((l) => analytics.acceptOpenedOffer(l.id));
    track(cartEvent(cart));
  }, [hydrated, cart, lastOrder]);
}

/** One view per visit to the detail, plus the seconds it was really on screen. */
export function useProductTracking({ id, name }: Pick<Product, 'id' | 'name'>) {
  useEffect(() => track({ type: 'product_viewed', ...productRef({ id, name }) }), [id, name]);

  useFocusEffect(
    useCallback(() => {
      let since: number | undefined = Date.now();
      const stop = () => {
        const seconds = since === undefined ? 0 : Math.round((Date.now() - since) / 1000);
        since = undefined;
        if (seconds > 0) track({ type: 'product_time', seconds, ...productRef({ id, name }) });
      };
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') since ??= Date.now();
        else stop();
      });
      return () => {
        subscription.remove();
        stop();
      };
    }, [id, name]),
  );
}

/**
 * Counts an offer once per visit to the screen that shows it. Waits for the whole catalog, because the
 * suggestion can change while products load, and for focus, because the cart tab stays mounted when hidden.
 */
export function useOfferTracking(offer: OfferRef) {
  const focused = useIsFocused();
  const { status } = useCatalog();
  const visible = focused && (status === 'ready' || status === 'partial');
  const shown = useRef(new Set<string>());
  const key = offerKey(offer);

  useEffect(() => {
    if (!visible || shown.current.has(key)) return;
    shown.current.add(key);
    track({ type: 'offer_shown', ...offer });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the key identifies the offer
  }, [visible, key]);
}
