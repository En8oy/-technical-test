/**
 * RECOMMENDATIONS: the API has no related products, so they are derived from the specs.
 * Only drives that fit in the same slot are suggested: a cheaper drive that can't be installed is no help.
 */
import type { Product } from '@/data/product';
import { capacityTier, queryProducts, NO_FILTERS } from '@/data/product-query';

/** PCIe generations work with each other; SATA and PCIe don't, even in the same M.2 slot. */
const bus = (product: Product) => product.connection.split(' ')[0];

const isCompatible = (a: Product, b: Product) =>
  a.id !== b.id && a.formFactor === b.formFactor && bus(a) === bus(b) && b.stock > 0;

/** Unknown speeds don't count against a product */
const isSlower = (a: Product, b: Product) => !!a.readMbs && !!b.readMbs && b.readMbs < a.readMbs;

const sameBrand = (a: Product, b: Product) => Number(b.brand === a.brand);
const hasReviews = (p: Product) => Number(p.reviews > 0);

/** Below this saving, switching isn't worth the shopper's attention */
const MIN_SAVING = 0.05;
/** Above this price, it's a different purchase, not an upgrade */
const MAX_UPGRADE_PRICE = 2.5;

/** Upsell: the next capacity tier at the same speed or faster, preferring the same brand and then the lowest price. */
export function findUpgrade(products: Product[], product: Product): Product | undefined {
  const tier = Number(capacityTier(product.capacityGb));
  return products
    .filter(
      (p) =>
        isCompatible(product, p) &&
        !isSlower(product, p) &&
        Number(capacityTier(p.capacityGb)) > tier &&
        p.price <= product.price * MAX_UPGRADE_PRICE,
    )
    .sort(
      (a, b) =>
        Number(capacityTier(a.capacityGb)) - Number(capacityTier(b.capacityGb)) ||
        sameBrand(product, b) - sameBrand(product, a) ||
        a.price - b.price,
    )[0];
}

/** Downsell: a cheaper drive of the same capacity tier, preferring those with reviews. */
export function findCheaper(products: Product[], product: Product): Product | undefined {
  const tier = capacityTier(product.capacityGb);
  return products
    .filter(
      (p) =>
        isCompatible(product, p) && capacityTier(p.capacityGb) === tier && p.price <= product.price * (1 - MIN_SAVING),
    )
    .sort((a, b) => hasReviews(b) - hasReviews(a) || a.price - b.price)[0];
}

/** For sold out products: available drives of the same capacity tier, closest in price first. */
export function findAlternatives(products: Product[], product: Product, limit = 3): Product[] {
  const tier = capacityTier(product.capacityGb);
  return products
    .filter((p) => isCompatible(product, p) && capacityTier(p.capacityGb) === tier)
    .sort((a, b) => Math.abs(a.price - product.price) - Math.abs(b.price - product.price))
    .slice(0, limit);
}

/** Best rated available products, skipping the ones already bought. */
export function findPopular(products: Product[], excludeIds: string[], limit = 4): Product[] {
  return queryProducts(products, { search: '', filters: { ...NO_FILTERS, inStockOnly: true }, sort: 'recommended' })
    .filter((p) => !excludeIds.includes(p.id))
    .slice(0, limit);
}
