import { findAlternatives, findCheaper, findUpgrade } from '@/data/recommendations';
import { makeProduct } from '@/test/products';

const base = makeProduct({ id: 'base', price: 1000 });

describe('recommendations', () => {
  it('upgrades to the next capacity, preferring the same brand', () => {
    const other = makeProduct({ id: 'other', brand: 'Adata', capacityGb: 2000, price: 1500 });
    const same = makeProduct({ id: 'same', capacityGb: 2000, price: 1800 });
    const huge = makeProduct({ id: 'huge', capacityGb: 4000, price: 1900 });
    expect(findUpgrade([huge, other, same], base)?.id).toBe('same');
  });

  it('never suggests drives that do not fit, are sold out, slower or cost far more', () => {
    const bigger = { capacityGb: 2000, price: 1500 };
    const invalid = [
      makeProduct({ ...bigger, id: 'slot', formFactor: '2.5"' }),
      makeProduct({ ...bigger, id: 'bus', connection: 'SATA III' }),
      makeProduct({ ...bigger, id: 'gone', stock: 0 }),
      makeProduct({ ...bigger, id: 'slow', readMbs: 3000 }),
      makeProduct({ ...bigger, id: 'expensive', price: 5000 }),
    ];
    expect(findUpgrade(invalid, base)).toBeUndefined();
  });

  it('suggests a cheaper drive only when the saving is worth it', () => {
    expect(findCheaper([makeProduct({ id: 'a', price: 980 })], base)).toBeUndefined();
    expect(findCheaper([makeProduct({ id: 'b', price: 800, connection: 'PCIe 3.0' })], base)?.id).toBe('b');
  });

  it('offers the closest price first for a sold out product', () => {
    const list = [makeProduct({ id: 'far', price: 400 }), makeProduct({ id: 'near', price: 1100 }), base];
    expect(findAlternatives(list, base).map((p) => p.id)).toEqual(['near', 'far']);
  });
});
