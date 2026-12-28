/**
 * CART + FAVORITES: pure state helpers (tested) used by the global store.
 * A cart line keeps a snapshot of what's needed to render it without refetching.
 */
export type CartLine = { id: string; title: string; price: number; image: string; qty: number; maxQty?: number };

export const MAX_QTY = 99;

export function addLine(cart: CartLine[], item: Omit<CartLine, 'qty'>, qty = 1): CartLine[] {
  const limit = Math.min(item.maxQty ?? MAX_QTY, MAX_QTY);
  const existing = cart.find((l) => l.id === item.id);
  if (existing) return cart.map((l) => (l.id === item.id ? { ...l, ...item, qty: Math.min(l.qty + qty, limit) } : l));
  return [...cart, { ...item, qty: Math.min(qty, limit) }];
}

/** qty ≤ 0 removes the line */
export function setLineQty(cart: CartLine[], id: string, qty: number): CartLine[] {
  if (qty <= 0) return cart.filter((l) => l.id !== id);
  return cart.map((l) => (l.id === id ? { ...l, qty: Math.min(qty, l.maxQty ?? MAX_QTY, MAX_QTY) } : l));
}

export const cartCount = (cart: CartLine[]) => cart.reduce((n, l) => n + l.qty, 0);
export const cartSubtotal = (cart: CartLine[]) => cart.reduce((sum, l) => sum + l.price * l.qty, 0);

export const toggleId = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
