import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { confirmPayment } from '@/data/payments';
import { useAppStore } from '@/data/store';
import { useAsync } from '@/hooks/use-async';
import { celebrate } from '@/lib/celebrate';

/** Back from Stripe (`?session_id=`): confirms the payment and turns the cart into a paid order, only once. */
export function usePaymentReturn() {
  const { session_id: sessionId } = useLocalSearchParams<{ session_id?: string }>();
  const { cart, lastOrder, placeOrder } = useAppStore();
  const {
    data: payment,
    error,
    reload,
  } = useAsync(async () => (sessionId ? confirmPayment(sessionId) : null), [sessionId]);

  useEffect(() => {
    if (!payment || !sessionId) return;
    if (lastOrder?.id !== payment.id) {
      placeOrder(cart, payment);
      celebrate(); // the browser may mute the sound here: there was no press on this page
    }
    router.setParams({ session_id: undefined }); // reloading or sharing the page doesn't repeat the check
  }, [payment, sessionId, lastOrder, cart, placeOrder]);

  return { confirming: !!sessionId && !error, error: sessionId ? error : null, retry: reload };
}
