/** PAYMENTS with Stripe in test mode, through our own endpoint (api/checkout.ts). Web only: it returns to a URL. */
import { Platform } from 'react-native';
import { z } from 'zod';

import type { CartLine } from '@/data/cart';
import { ApiError, fetchJson } from '@/lib/api';
import { AppError } from '@/lib/errors';

const ENDPOINT = '/api/checkout';

/** False without a key on the server: the store keeps working with demo orders. */
export async function isPaymentAvailable() {
  if (Platform.OS !== 'web') return false;
  const schema = z.object({ available: z.boolean() });
  return fetchJson(ENDPOINT, { schema }).then(
    (r) => r.available,
    () => false,
  );
}

/** Creates the payment and returns the address of Stripe's page. The server checks price and stock again. */
export async function createPayment(lines: CartLine[]) {
  try {
    const { url } = await fetchJson(ENDPOINT, {
      method: 'POST',
      body: { items: lines.map(({ id, qty }) => ({ id, qty })) },
      schema: z.object({ url: z.url().startsWith('https://checkout.stripe.com/') }),
      timeoutMs: 20000,
    });
    return url;
  } catch (error) {
    throw new AppError(
      error instanceof ApiError && error.status === 409 ? 'payment.errors.stock' : 'payment.errors.open',
    );
  }
}

/** Asks Stripe, through the server, if the payment was really made: the URL alone proves nothing. */
export async function confirmPayment(sessionId: string) {
  const schema = z.object({ paid: z.boolean(), total: z.number() });
  const { paid, total } = await fetchJson(`${ENDPOINT}?session_id=${encodeURIComponent(sessionId)}`, { schema }).catch(
    () => {
      throw new AppError('payment.errors.confirm'); // the money may have moved: don't invite to pay again
    },
  );
  if (!paid) throw new AppError('payment.errors.notPaid');
  return { id: sessionId.slice(-6).toUpperCase(), total };
}
