/**
 * DASHBOARD DATA (sample). Built on top of the items repository so it works with any
 * data source. With a real backend, replace these with dedicated endpoints / SQL views
 * (aggregates over every row shouldn't be computed on the client).
 */
import { ITEM_CATEGORIES, itemsRepo, type Item } from '@/data/items';

/** stock at or below this (and above 0) counts as "low stock" */
export const LOW_STOCK = 3;

export type AdminStats = {
  total: number;
  hidden: number;
  outOfStock: number;
  inventoryValue: number;
  lowStock: Item[];
  byCategory: { category: (typeof ITEM_CATEGORIES)[number]; count: number }[];
};

export function computeAdminStats(items: Item[]): AdminStats {
  return {
    total: items.length,
    hidden: items.filter((i) => !i.active).length,
    outOfStock: items.filter((i) => i.stock <= 0).length,
    inventoryValue: items.reduce((sum, i) => sum + i.price * Math.max(i.stock, 0), 0),
    lowStock: items.filter((i) => i.stock > 0 && i.stock <= LOW_STOCK).sort((a, b) => a.stock - b.stock),
    byCategory: ITEM_CATEGORIES.map((category) => ({
      category,
      count: items.filter((i) => i.category === category).length,
    })),
  };
}

export async function getAdminStats(): Promise<AdminStats> {
  const { items } = await itemsRepo.list({ page: 1, pageSize: 1000 });
  return computeAdminStats(items);
}

/** Featured, visible items for the customer home (newest first). */
export async function getFeaturedItems(limit = 8): Promise<Item[]> {
  const { items } = await itemsRepo.list({
    page: 1,
    pageSize: 100,
    filters: { active: true },
    sort: { field: 'createdAt', dir: 'desc' },
  });
  return items.filter((i) => i.tags.includes('featured')).slice(0, limit);
}
