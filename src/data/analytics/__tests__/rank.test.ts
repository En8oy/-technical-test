import type { Product } from '@/data/product';

import { rankProducts } from '..';

const product = (id: string, stock: number) => ({ id, name: `Drive ${id}`, stock }) as Product;
const catalog = [product('a', 9), product('b', 0), product('c', 4)];
const stats = [{ productId: 'c', name: 'Drive c', clicks: 1, views: 3, seconds: 10, sold: 0 }];
const ids = (order: Parameters<typeof rankProducts>[2]) =>
  rankProducts(catalog, stats, order).map((row) => row.product.id);

it('ranks the whole catalog, including products nobody opened', () => {
  expect(ids('mostViewed')).toEqual(['c', 'a', 'b']);
  expect(ids('leastViewed')).toEqual(['a', 'b', 'c']);
  expect(ids('lowStock')).toEqual(['b', 'c', 'a']);
  expect(rankProducts(catalog, stats, 'mostViewed')[1].stats.views).toBe(0);
});
