/**
 * SAMPLE RESOURCE: "items" (a product-like entity) used by the template pages
 * (Explore list, Details, item form, cart). Replace it with your project's domain:
 * 1. change the Zod schema + options below,
 * 2. adapt `itemFormSchema` in src/lib/schemas.ts and <ItemForm>,
 * 3. point `rest.path` / `supabase.table` at your backend and set EXPO_PUBLIC_DATA_SOURCE.
 * Option labels are i18n keys (items.categories.*, items.conditions.*, items.tags.*).
 */
import { z } from 'zod';

import { createRepository } from '@/data/repository';
import i18n from '@/i18n';
import type { ItemForm } from '@/lib/schemas';

export const ITEM_CATEGORIES = ['a', 'b', 'c'] as const;
export const ITEM_CONDITIONS = ['new', 'used', 'refurbished'] as const;
export const ITEM_TAGS = ['featured', 'sale', 'limited'] as const;

export const itemSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.enum(ITEM_CATEGORIES),
  condition: z.enum(ITEM_CONDITIONS),
  tags: z.array(z.enum(ITEM_TAGS)),
  price: z.number(),
  stock: z.number(),
  /** YYYY-MM-DD */
  releaseDate: z.string(),
  active: z.boolean(),
  /** URL or data: URI; '' = no image */
  image: z.string(),
  createdAt: z.string(),
});
export type Item = z.infer<typeof itemSchema>;
export type ItemInput = ItemForm;

/** Sort options shown in Explore → ListQuery.sort */
export const ITEM_SORTS = {
  newest: { field: 'createdAt', dir: 'desc' },
  priceAsc: { field: 'price', dir: 'asc' },
  priceDesc: { field: 'price', dir: 'desc' },
  title: { field: 'title', dir: 'asc' },
} as const;
export type ItemSort = keyof typeof ITEM_SORTS;

const seed = (): Item[] =>
  Array.from({ length: 30 }, (_, i) => {
    const n = i + 1;
    return {
      id: String(n),
      title: i18n.t('sample.title', { n }),
      description: i18n.t('sample.description'),
      category: ITEM_CATEGORIES[i % 3],
      condition: ITEM_CONDITIONS[i % 5 === 0 ? 1 : i % 7 === 0 ? 2 : 0],
      tags: i % 4 === 0 ? ['featured'] : i % 6 === 0 ? ['sale'] : [],
      price: ((n * 37) % 90) * 100 + 199.99,
      stock: n % 9 === 0 ? 0 : (n * 7) % 25,
      releaseDate: new Date(2026, i % 12, (n % 27) + 1).toISOString().slice(0, 10),
      active: true,
      image: `https://picsum.photos/seed/sample-${n}/800/500`,
      // newest first = item 1 first
      createdAt: new Date(Date.UTC(2026, 0, 1) - n * 3600_000).toISOString(),
    };
  });

export const itemsRepo = createRepository<Item, ItemInput>({
  schema: itemSchema,
  searchFields: ['title', 'description'],
  mock: {
    storageKey: 'mock.items.v1',
    seed,
    build: (input, existing, id) => ({
      ...(existing ?? { id: id!, createdAt: new Date().toISOString() }),
      ...input,
    }),
  },
  rest: { path: '/items' },
  supabase: { table: 'items' },
});
