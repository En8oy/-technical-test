/** Catalog products joined with their stats, in the order the admin asks for. */
import type { Product } from '@/data/product';

import { emptyProductStats, type ProductStats } from './stats';

export const PRODUCT_ORDERS = ['mostViewed', 'leastViewed', 'mostTime', 'bestSelling', 'lowStock'] as const;
export type ProductOrder = (typeof PRODUCT_ORDERS)[number];
export type RankedProduct = { product: Product; stats: ProductStats };

const COMPARE: Record<ProductOrder, (a: RankedProduct, b: RankedProduct) => number> = {
  mostViewed: (a, b) => b.stats.views - a.stats.views || b.stats.seconds - a.stats.seconds,
  leastViewed: (a, b) => a.stats.views - b.stats.views || a.stats.seconds - b.stats.seconds,
  mostTime: (a, b) => b.stats.seconds - a.stats.seconds,
  bestSelling: (a, b) => b.stats.sold - a.stats.sold || b.stats.views - a.stats.views,
  lowStock: (a, b) => a.product.stock - b.product.stock,
};

export function rankProducts(products: Product[], stats: ProductStats[], order: ProductOrder): RankedProduct[] {
  const byId = new Map(stats.map((s) => [s.productId, s]));
  return products
    .map((product) => ({
      product,
      // Products nobody has opened are the ones the admin needs to notice
      stats: byId.get(product.id) ?? emptyProductStats(product.id, product.name),
    }))
    .sort(COMPARE[order]);
}
