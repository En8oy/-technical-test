import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native-paper';

import { MediaCard } from '@/components/media-card';
import type { Item } from '@/data/items';
import { useAccess } from '@/hooks/use-access';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney } from '@/lib/format';

import { FavoriteButton } from './favorite-button';

export const itemImage = (item: Pick<Item, 'id' | 'image'>) =>
  item.image || `https://picsum.photos/seed/item-${item.id}/800/500`;

/** Grid card for an Item: image + favorite, category tag, condition/stock and price. */
export function ItemCard({ item }: { item: Item }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { can } = useAccess();
  const status = !item.active
    ? t('details.hidden')
    : item.stock > 0
      ? t(`items.conditions.${item.condition}`)
      : t('details.outOfStock');
  return (
    <MediaCard
      title={item.title}
      subtitle={status}
      tag={t(`items.categories.${item.category}`)}
      image={itemImage(item)}
      action={can('favorites.use') ? <FavoriteButton id={item.id} mode="contained" /> : undefined}
      meta={
        <Text variant="titleMedium" style={{ color: colors.primary, fontWeight: '700' }}>
          {formatMoney(item.price)}
        </Text>
      }
      onPress={() => router.push({ pathname: '/details/[id]', params: { id: item.id } })}
    />
  );
}
