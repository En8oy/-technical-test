import { addLine, cartCount, cartSubtotal, setLineQty, toggleId, type CartLine } from '@/data/cart';

const item = { id: '1', title: 'A', price: 10, image: '' };

describe('cart helpers', () => {
  it('adds a new line and increments an existing one', () => {
    let cart: CartLine[] = addLine([], item);
    cart = addLine(cart, item, 2);
    expect(cart).toHaveLength(1);
    expect(cart[0].qty).toBe(3);
  });

  it('caps quantity at the stock limit', () => {
    const cart = addLine([], { ...item, maxQty: 2 }, 5);
    expect(cart[0].qty).toBe(2);
  });

  it('removes a line when qty goes to 0', () => {
    expect(setLineQty(addLine([], item), '1', 0)).toEqual([]);
  });

  it('computes count and subtotal', () => {
    const cart = addLine(addLine([], item, 2), { ...item, id: '2', price: 5.5 });
    expect(cartCount(cart)).toBe(3);
    expect(cartSubtotal(cart)).toBe(25.5);
  });

  it('toggles favorite ids', () => {
    expect(toggleId(toggleId([], 'a'), 'a')).toEqual([]);
    expect(toggleId(['a'], 'b')).toEqual(['a', 'b']);
  });
});
