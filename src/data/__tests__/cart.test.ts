import { addToLine, cartCount, cartSubtotal, replaceLine, resolveCart, setLine, toCartItem } from '@/data/cart';
import { makeProduct } from '@/test/products';

const product = makeProduct({ id: 'a', price: 100, stock: 3 });
const item = toCartItem(product);
const byId = (...list: ReturnType<typeof makeProduct>[]) => new Map(list.map((p) => [p.id, p]));

describe('cart lines', () => {
  it('never goes over the stock', () => {
    expect(addToLine(addToLine([], item, 2), item, 5)[0].qty).toBe(3);
    expect(setLine([], item, 99)[0].qty).toBe(3);
  });

  it('does not add sold out products', () => {
    expect(addToLine([], { ...item, stock: 0 })).toEqual([]);
  });

  it('removes the line at zero units', () => {
    expect(setLine(addToLine([], item), item, 0)).toEqual([]);
  });

  it('counts products, not units, and adds up the subtotal', () => {
    const cart = addToLine(addToLine([], item, 2), { ...item, id: 'b', price: 50 });
    expect([cartCount(cart), cartSubtotal(cart)]).toEqual([2, 250]);
    expect(cartCount(cart.map((l) => (l.id === 'b' ? { ...l, qty: 0 } : l)))).toBe(1);
  });

  it('switches a product in place, merging it if it was already there', () => {
    const cart = addToLine(addToLine([], item, 2), { ...item, id: 'b', stock: 10 });
    const next = replaceLine(cart, 'a', { ...item, id: 'b', stock: 10 });
    expect(next.map((l) => [l.id, l.qty])).toEqual([['b', 3]]);
  });
});

describe('resolveCart', () => {
  const cart = addToLine([], item, 3);

  it('applies the live price and remembers the old one', () => {
    const [line] = resolveCart(cart, byId({ ...product, price: 80 }), true);
    expect(line).toMatchObject({ price: 80, previousPrice: 100, qty: 3 });
  });

  it('reduces the units when the stock dropped', () => {
    expect(resolveCart(cart, byId({ ...product, stock: 1 }), true)[0]).toMatchObject({ qty: 1, issue: 'reduced' });
  });

  it('leaves sold out and discontinued products out of the total', () => {
    for (const catalog of [byId({ ...product, stock: 0 }), byId(makeProduct({ id: 'z' }))]) {
      const lines = resolveCart(cart, catalog, true);
      expect(lines[0].issue).toBe('unavailable');
      expect(cartSubtotal(lines)).toBe(0);
    }
  });

  it('trusts the saved line while the catalog is still loading', () => {
    expect(resolveCart(cart, new Map(), false)).toEqual(cart);
  });
});
