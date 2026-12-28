import { useTranslation } from 'react-i18next';
import { Button } from 'react-native-paper';

import { useToast } from '@/components/toast';
import { toCartItem } from '@/data/cart';
import { findUpgrade } from '@/data/recommendations';
import { useCart } from '@/hooks/use-cart';
import { useCatalog } from '@/hooks/use-catalog';

import { RecommendationCard } from './recommendation-card';

/** One upsell at most in the cart: the first line that has a bigger compatible drive. */
export function CartUpgrade() {
  const { t } = useTranslation();
  const toast = useToast();
  const { products, byId } = useCatalog();
  const { lines, replaceCartItem } = useCart();

  for (const line of lines) {
    const product = line.qty > 0 ? byId.get(line.id) : undefined;
    const upgrade = product && findUpgrade(products, product);
    // Skip if it's already in the cart or there aren't enough units to replace the line
    if (!product || !upgrade || upgrade.stock < line.qty || lines.some((l) => l.id === upgrade.id)) continue;
    return (
      <RecommendationCard
        kind="upgrade"
        product={upgrade}
        comparedTo={product}
        units={line.qty}
        action={
          <Button
            mode="contained-tonal"
            onPress={() => {
              replaceCartItem(product.id, toCartItem(upgrade));
              toast(t('recommendations.swapped'));
            }}>
            {t('recommendations.swap')}
          </Button>
        }
      />
    );
  }
  return null;
}
