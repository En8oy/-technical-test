import { cartCount, cartSubtotal, resolveCart } from '@/data/cart';
import { useAppStore } from '@/data/store';
import { useCatalog } from '@/hooks/use-catalog';

/** Cart checked against the live catalog: use it instead of the stored lines to show prices, units or totals. */
export function useCart() {
  const { cart, setCartItem, addToCart, replaceCartItem, clearCart, placeOrder } = useAppStore();
  const { byId, status } = useCatalog();
  const lines = resolveCart(cart, byId, status === 'ready' && byId.size > 0);
  return {
    lines,
    count: cartCount(lines),
    subtotal: cartSubtotal(lines),
    qtyOf: (id: string) => lines.find((l) => l.id === id)?.qty ?? 0,
    setCartItem,
    addToCart,
    replaceCartItem,
    clearCart,
    placeOrder,
  };
}
