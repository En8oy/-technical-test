/**
 * PAYMENTS (Vercel Function): the only code that knows the Stripe secret key.
 *   GET  /api/checkout                 → { available }
 *   GET  /api/checkout?session_id=cs_… → { paid, total }
 *   POST /api/checkout { items }       → { url } of the payment page hosted by Stripe
 * Prices and stock come from the catalog, never from the client. Only test keys are accepted: this store must
 * never charge anyone. Plain HTTP instead of the SDK: two endpoints are all we need.
 */
const CATALOG_URL = process.env.EXPO_PUBLIC_API_URL || 'https://www.cyberpuerta.mx/api-internal/hiring';
/** Pinned: Stripe renames parameters between versions */
const STRIPE_VERSION = '2026-09-30.endive';
const PAGE_SIZE = 100;
const MAX_PAGES = 20;
const MAX_LINES = 50;

type Item = { id: string; qty: number };
type CatalogItem = { id: string; title: string; price: number; stock: number };

const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

function testKey() {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  return key && /^(sk|rk)_test_/.test(key) ? key : undefined;
}

async function stripe<T>(key: string, path: string, body?: URLSearchParams): Promise<T> {
  const response = await fetch(`https://api.stripe.com/v1${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${key}`, 'Stripe-Version': STRIPE_VERSION },
    body,
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    const { error } = (await response.json()) as { error?: { message?: string } };
    throw new Error(`Stripe ${response.status}: ${error?.message}`);
  }
  return (await response.json()) as T;
}

async function loadCatalog(): Promise<Map<string, CatalogItem>> {
  const byId = new Map<string, CatalogItem>();
  for (let page = 1; page <= MAX_PAGES; page++) {
    const response = await fetch(`${CATALOG_URL}/catalog?page=${page}&pageSize=${PAGE_SIZE}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Catalog ${response.status}`);
    const { items } = (await response.json()) as { items: CatalogItem[] };
    items.forEach((item) => byId.set(item.id, item));
    if (items.length < PAGE_SIZE) break;
  }
  return byId;
}

function parseItems(body: unknown): Item[] | undefined {
  const items = (body as { items?: unknown } | null)?.items;
  if (!Array.isArray(items) || !items.length || items.length > MAX_LINES) return undefined;
  const valid = items.every(
    (i: Partial<Item> | null) => typeof i?.id === 'string' && Number.isInteger(i.qty) && Number(i.qty) > 0,
  );
  const unique = new Set(items.map((i: Item) => i?.id)).size === items.length; // repeated lines would dodge the stock limit
  return valid && unique ? (items as Item[]) : undefined;
}

export async function GET(request: Request) {
  const key = testKey();
  const sessionId = new URL(request.url).searchParams.get('session_id');
  if (!sessionId) return reply({ available: !!key });
  if (!key) return reply({ error: 'unavailable' }, 503);
  if (!/^cs_test_\w+$/.test(sessionId)) return reply({ error: 'invalid' }, 400);
  try {
    const session = await stripe<{ payment_status: string; amount_total: number }>(
      key,
      `/checkout/sessions/${sessionId}`,
    );
    return reply({ paid: session.payment_status === 'paid', total: session.amount_total / 100 });
  } catch (error) {
    console.error(error);
    return reply({ error: 'stripe' }, 502);
  }
}

export async function POST(request: Request) {
  const key = testKey();
  if (!key) return reply({ error: 'unavailable' }, 503);
  const items = parseItems(await request.json().catch(() => null));
  if (!items) return reply({ error: 'invalid' }, 400);

  try {
    const catalog = await loadCatalog();
    const { origin } = new URL(request.url);
    const params = new URLSearchParams({
      mode: 'payment',
      'allowed_payment_method_types[0]': 'card',
      locale: 'auto',
      success_url: `${origin}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
    });
    for (const [i, { id, qty }] of items.entries()) {
      const product = catalog.get(id);
      if (!product || product.stock < qty) return reply({ error: 'stock' }, 409);
      params.set(`line_items[${i}][quantity]`, String(qty));
      params.set(`line_items[${i}][price_data][currency]`, 'mxn');
      params.set(`line_items[${i}][price_data][unit_amount]`, String(Math.round(product.price * 100)));
      params.set(`line_items[${i}][price_data][product_data][name]`, product.title.slice(0, 200));
    }
    const session = await stripe<{ url: string }>(key, '/checkout/sessions', params);
    return reply({ url: session.url });
  } catch (error) {
    console.error(error);
    return reply({ error: 'stripe' }, 502);
  }
}
