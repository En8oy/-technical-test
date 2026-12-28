import { confirmPayment, createPayment } from '@/data/payments';

const mockFetch = jest.fn();
const answer = (status: number, body: unknown) =>
  mockFetch.mockResolvedValue({ ok: status < 400, status, headers: {}, text: async () => JSON.stringify(body) });
const lines = [{ id: 'a', name: 'NV3', price: 100, picture: '', qty: 1, stock: 2 }];

beforeEach(() => {
  globalThis.fetch = mockFetch.mockReset();
});

it('explains why the payment page did not open', async () => {
  answer(409, { error: 'stock' });
  await expect(createPayment(lines)).rejects.toMatchObject({ key: 'payment.errors.stock' });
  answer(502, { error: 'stripe' });
  await expect(createPayment(lines)).rejects.toMatchObject({ key: 'payment.errors.open' });
  mockFetch.mockRejectedValue(new TypeError('offline'));
  await expect(createPayment(lines)).rejects.toMatchObject({ key: 'payment.errors.open' });
});

it('only opens pages hosted by Stripe', async () => {
  answer(200, { url: 'https://example.com/pay' });
  await expect(createPayment(lines)).rejects.toMatchObject({ key: 'payment.errors.open' });
});

it('tells an unpaid order apart from a failed confirmation', async () => {
  answer(200, { paid: false, total: 100 });
  await expect(confirmPayment('cs_test_1')).rejects.toMatchObject({ key: 'payment.errors.notPaid' });
  answer(502, { error: 'stripe' });
  await expect(confirmPayment('cs_test_1')).rejects.toMatchObject({ key: 'payment.errors.confirm' });
  answer(200, { paid: true, total: 100 });
  await expect(confirmPayment('cs_test_abc123')).resolves.toEqual({ id: 'ABC123', total: 100 });
});
