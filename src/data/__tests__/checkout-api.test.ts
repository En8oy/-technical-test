/** @jest-environment node */
import { GET, POST } from '../../../api/checkout';

const catalog = [{ id: 'a', title: 'NV3 1TB', price: 2959.5, stock: 3 }];
const mockFetch = jest.fn();
const post = (body: unknown) =>
  POST(new Request('https://shop.test/api/checkout', { method: 'POST', body: JSON.stringify(body) }));
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  process.env.STRIPE_SECRET_KEY = 'sk_test_fixture';
  globalThis.fetch = mockFetch.mockReset().mockImplementation(async (url: string) => {
    if (url.includes('/catalog')) return json({ items: catalog });
    if (url.includes('cs_test_paid')) return json({ payment_status: 'paid', amount_total: 591900 });
    return json({ url: 'https://checkout.stripe.com/c/pay/cs_test_1' });
  });
});
afterAll(() => {
  delete process.env.STRIPE_SECRET_KEY;
});

it('charges the catalog price, whatever the client sends', async () => {
  const response = await post({ items: [{ id: 'a', qty: 2, price: 1 }] });
  expect(await response.json()).toEqual({ url: 'https://checkout.stripe.com/c/pay/cs_test_1' });
  const params = mockFetch.mock.calls.at(-1)[1].body as URLSearchParams;
  expect(params.get('line_items[0][price_data][unit_amount]')).toBe('295950');
  expect(params.get('line_items[0][quantity]')).toBe('2');
});

it('rejects more units than the stock, unknown products and repeated lines', async () => {
  expect((await post({ items: [{ id: 'a', qty: 4 }] })).status).toBe(409);
  expect((await post({ items: [{ id: 'zzz', qty: 1 }] })).status).toBe(409);
  expect(
    (
      await post({
        items: [
          { id: 'a', qty: 2 },
          { id: 'a', qty: 2 },
        ],
      })
    ).status,
  ).toBe(400);
  expect((await post({ items: [{ id: 'a', qty: -1 }] })).status).toBe(400);
  expect(mockFetch.mock.calls.some(([url]) => url.includes('stripe'))).toBe(false);
});

it('never works with a live key', async () => {
  process.env.STRIPE_SECRET_KEY = 'sk_live_fixture';
  expect(await (await GET(new Request('https://shop.test/api/checkout'))).json()).toEqual({ available: false });
  expect((await post({ items: [{ id: 'a', qty: 1 }] })).status).toBe(503);
});

it('confirms a payment with Stripe and rejects ids that are not from test mode', async () => {
  const get = (id: string) => GET(new Request(`https://shop.test/api/checkout?session_id=${id}`));
  expect(await (await get('cs_test_paid')).json()).toEqual({ paid: true, total: 5919 });
  expect((await get('../customers')).status).toBe(400);
});
