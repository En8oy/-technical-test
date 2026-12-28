/** PRODUCT QUERY: search, filters, sorting and filter counts over the loaded catalog. Pure functions. */
import { searchable, type Product } from '@/data/product';

/** Close capacities (960 GB / 1 TB) are the same choice for a shopper, so they share a tier. */
export const CAPACITY_TIERS = [
  { key: '256', label: '≤ 256 GB', below: 300 },
  { key: '500', label: '500 GB', below: 700 },
  { key: '1000', label: '1 TB', below: 1500 },
  { key: '2000', label: '2 TB', below: 3000 },
  { key: '4000', label: '4 TB+', below: Infinity },
] as const;

export const capacityTier = (gb: number) => CAPACITY_TIERS.find((tier) => gb < tier.below)!.key;

export const SORTS = ['recommended', 'priceAsc', 'priceDesc', 'pricePerGb', 'rating'] as const;
export type ProductSort = (typeof SORTS)[number];

export const FILTER_GROUPS = ['capacity', 'formFactor', 'connection', 'brand'] as const;
export type FilterGroup = (typeof FILTER_GROUPS)[number];
export type Filters = Record<FilterGroup, string[]> & { inStockOnly: boolean };
export type ProductQuery = { search: string; filters: Filters; sort: ProductSort };

export const NO_FILTERS: Filters = { capacity: [], formFactor: [], connection: [], brand: [], inStockOnly: false };

const groupValue = (product: Product, group: FilterGroup): string =>
  group === 'capacity' ? capacityTier(product.capacityGb) : product[group];

const words = (search: string) => searchable(search).split(/\s+/).filter(Boolean);

function matches(product: Product, terms: string[], filters: Filters, ignore?: FilterGroup) {
  if (filters.inStockOnly && product.stock <= 0) return false;
  for (const group of FILTER_GROUPS) {
    if (group === ignore || !filters[group].length) continue;
    if (!filters[group].includes(groupValue(product, group))) return false;
  }
  return terms.every((term) => product.searchText.includes(term));
}

/** Rating weighted by its reviews: a 5.0 from one person must not beat a 4.8 from a hundred. */
const popularity = (p: Product) => (p.reviews * p.rating + 5 * 4) / (p.reviews + 5);
export const pricePerGb = (p: Pick<Product, 'price' | 'capacityGb'>) =>
  p.capacityGb ? p.price / p.capacityGb : Infinity;

const COMPARE: Record<ProductSort, (a: Product, b: Product) => number> = {
  recommended: (a, b) => popularity(b) - popularity(a) || b.reviews - a.reviews,
  priceAsc: (a, b) => a.price - b.price,
  priceDesc: (a, b) => b.price - a.price,
  pricePerGb: (a, b) => pricePerGb(a) - pricePerGb(b),
  rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
};

/** Sold out products always go last: they are visible but never in the way of what can be bought. */
export function queryProducts(products: Product[], { search, filters, sort }: ProductQuery): Product[] {
  const terms = words(search);
  return products
    .filter((p) => matches(p, terms, filters))
    .sort((a, b) => Number(a.stock <= 0) - Number(b.stock <= 0) || COMPARE[sort](a, b));
}

export type FilterOption = { value: string; count: number };

/** Options of a group with how many products each would show, given the search and the other groups. */
export function filterOptions(products: Product[], query: ProductQuery, group: FilterGroup): FilterOption[] {
  const terms = words(query.search);
  const counts = new Map<string, number>();
  for (const product of products) {
    const value = groupValue(product, group);
    if (!value) continue;
    counts.set(value, (counts.get(value) ?? 0) + Number(matches(product, terms, query.filters, group)));
  }
  const options = [...counts].map(([value, count]) => ({ value, count }));
  return group === 'capacity'
    ? options.sort((a, b) => Number(a.value) - Number(b.value))
    : options.sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

export const activeFilterCount = (filters: Filters) =>
  FILTER_GROUPS.reduce((n, group) => n + filters[group].length, Number(filters.inStockOnly));

export const toggleFilter = (filters: Filters, group: FilterGroup, value: string): Filters => ({
  ...filters,
  [group]: filters[group].includes(value) ? filters[group].filter((v) => v !== value) : [...filters[group], value],
});
