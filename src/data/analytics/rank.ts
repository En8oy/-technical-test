/** Catalog products joined with their stats, in the order the admin asks for. */
import type { Product } from '@/data/product';

import type { ProductStats } from './stats';

export const PRODUCT_ORDERS = ['mostViewed', 'leastViewed', 'lowStock'] as const;
export type ProductOrder = (typeof PRODUCT_ORDERS)[number];
export type RankedProduct = { product: Product; stats: ProductStats };

const COMPARE: Record<ProductOrder, (a: RankedProduct, b: RankedProduct) => number> = {
  mostViewed: (a, b) => b.stats.views - a.stats.views || b.stats.seconds - a.stats.seconds,
  leastViewed: (a, b) => a.stats.views - b.stats.views || a.stats.seconds - b.stats.seconds,
  lowStock: (a, b) => a.product.stock - b.product.stock,
};

export function rankProducts(products: Product[], stats: ProductStats[], order: ProductOrder): RankedProduct[] {
  const byId = new Map(stats.map((s) => [s.productId, s]));
  return products
    .map((product) => ({
      product,
      // Products nobody has opened are the ones the admin needs to notice
      stats: byId.get(product.id) ?? {
        productId: product.id,
        name: product.name,
        clicks: 0,
        views: 0,
        seconds: 0,
        sold: 0,
      },
    }))
    .sort(COMPARE[order]);
}
