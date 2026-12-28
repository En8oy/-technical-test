/**
 * CART: pure helpers used by the global store.
 * Each line keeps a snapshot of the product, so the cart renders before the catalog loads.
 * `resolveCart` then checks it against the live catalog (price and stock may have changed since).
 */
import type { Product } from '@/data/product';

export type CartLine = { id: string; name: string; price: number; picture: string; qty: number; stock: number };
export type CartItem = Omit<CartLine, 'qty'>;

export const toCartItem = ({ id, name, price, picture, stock }: Product): CartItem => ({
  id,
  name,
  price,
  picture,
  stock,
});

/** Sets the units of a product, limited to its stock. Zero or less removes the line. */
export function setLine(cart: CartLine[], item: CartItem, qty: number): CartLine[] {
  const limited = Math.min(Math.floor(qty), item.stock);
  if (limited <= 0) return cart.filter((l) => l.id !== item.id);
  const line = { ...item, qty: limited };
  return cart.some((l) => l.id === item.id) ? cart.map((l) => (l.id === item.id ? line : l)) : [...cart, line];
}

/** Adds units to whatever is already in the cart, limited to the stock. */
export const addToLine = (cart: CartLine[], item: CartItem, qty = 1) =>
  setLine(cart, item, (cart.find((l) => l.id === item.id)?.qty ?? 0) + qty);

/** Swaps a product for another one in the same position, keeping the units (up to the new stock). */
export function replaceLine(cart: CartLine[], id: string, item: CartItem): CartLine[] {
  const old = cart.find((l) => l.id === id);
  if (!old || item.stock <= 0) return cart;
  const merged = (cart.find((l) => l.id === item.id)?.qty ?? 0) + old.qty;
  return cart
    .filter((l) => l.id !== item.id)
    .map((l) => (l.id === id ? { ...item, qty: Math.min(merged, item.stock) } : l));
}

export type ResolvedLine = CartLine & {
  /** 'reduced': fewer units available than requested · 'unavailable': sold out or no longer sold */
  issue?: 'reduced' | 'unavailable';
  /** Price when it was added, only if it changed */
  previousPrice?: number;
};

/** Cart lines with live price and stock. Until the catalog is complete, a missing product keeps its snapshot. */
export function resolveCart(
  cart: CartLine[],
  byId: ReadonlyMap<string, Product>,
  catalogComplete: boolean,
): ResolvedLine[] {
  return cart.map((line) => {
    const product = byId.get(line.id);
    if (!product) return catalogComplete ? { ...line, qty: 0, stock: 0, issue: 'unavailable' } : line;
    const qty = Math.min(line.qty, product.stock);
    return {
      ...toCartItem(product),
      qty,
      issue: qty === 0 ? 'unavailable' : qty < line.qty ? 'reduced' : undefined,
      previousPrice: product.price !== line.price ? line.price : undefined,
    };
  });
}

/** Different products that can be ordered, not units: five of the same drive count as one. */
export const cartCount = (cart: CartLine[]) => cart.filter((l) => l.qty > 0).length;
export const cartSubtotal = (cart: CartLine[]) => cart.reduce((sum, l) => sum + l.price * l.qty, 0);

export type Order = {
  id: string;
  lines: CartLine[];
  total: number;
  /** Paid on Stripe (test mode). Without it, it's a demo order */
  paid?: boolean;
};
