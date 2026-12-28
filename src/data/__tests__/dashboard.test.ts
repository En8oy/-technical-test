import { computeAdminStats } from '@/data/dashboard';
import type { Item } from '@/data/items';

const item = (patch: Partial<Item>): Item => ({
  id: '1',
  title: 'X',
  description: '',
  category: 'a',
  condition: 'new',
  tags: [],
  price: 10,
  stock: 5,
  releaseDate: '2027-01-01',
  active: true,
  image: '',
  createdAt: '2027-01-01T00:00:00Z',
  ...patch,
});

describe('computeAdminStats', () => {
  it('computes inventory KPIs', () => {
    const stats = computeAdminStats([
      item({ id: '1', stock: 0 }),
      item({ id: '2', stock: 2, price: 100, category: 'b' }),
      item({ id: '3', stock: 1, active: false }),
    ]);
    expect(stats.total).toBe(3);
    expect(stats.outOfStock).toBe(1);
    expect(stats.hidden).toBe(1);
    expect(stats.inventoryValue).toBe(210);
    expect(stats.lowStock.map((i) => i.id)).toEqual(['3', '2']);
    expect(stats.byCategory).toEqual([
      { category: 'a', count: 2 },
      { category: 'b', count: 1 },
      { category: 'c', count: 0 },
    ]);
  });
});
