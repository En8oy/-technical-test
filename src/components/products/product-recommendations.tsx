import { useTranslation } from 'react-i18next';

import { Section } from '@/components/ui';
import { isSoldOut, type Product } from '@/data/product';
import { findAlternatives, findCheaper, findUpgrade } from '@/data/recommendations';
import { useCatalog } from '@/hooks/use-catalog';

import { RecommendationCard } from './recommendation-card';

/** Available product: more space (upsell) and a cheaper option (downsell). Sold out: what to buy instead. */
export function ProductRecommendations({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { products } = useCatalog();
  const soldOut = isSoldOut(product);
  const suggestions = soldOut
    ? findAlternatives(products, product).map((p) => ({ kind: 'alternative' as const, product: p }))
    : [
        { kind: 'upgrade' as const, product: findUpgrade(products, product) },
        { kind: 'cheaper' as const, product: findCheaper(products, product) },
      ].flatMap((s) => (s.product ? [{ kind: s.kind, product: s.product }] : []));

  if (!suggestions.length) return null;
  return (
    <Section title={t(soldOut ? 'recommendations.titleSoldOut' : 'recommendations.title')}>
      {suggestions.map((s) => (
        <RecommendationCard
          key={s.product.id}
          kind={s.kind}
          placement="product"
          product={s.product}
          comparedTo={product}
        />
      ))}
    </Section>
  );
}
