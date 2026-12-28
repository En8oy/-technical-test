import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SegmentedButtons, Text } from 'react-native-paper';

import type { ProductStats as Stats } from '@/data/analytics';
import { useCatalog } from '@/hooks/use-catalog';
import { formatNumber } from '@/lib/format';

import { BarRow } from './bar-row';
import { Panel } from './panel';

const LIMIT = 8;

/** Which products attract shoppers and which ones they skip. */
export function ProductStats({ products }: { products: Stats[] }) {
  const { t } = useTranslation();
  const { products: catalog, status } = useCatalog();
  const [order, setOrder] = useState<'most' | 'least'>('most');
  const top = Math.max(1, ...products.map((p) => p.views));
  const visible = (order === 'most' ? products : [...products].reverse()).slice(0, LIMIT);
  const viewed = new Set(products.filter((p) => p.views > 0).map((p) => p.productId));
  const neverViewed = catalog.filter((p) => !viewed.has(p.id)).length;

  const time = (total: number) => {
    const minutes = Math.floor(total / 60);
    return minutes ? t('admin.minutes', { minutes, seconds: total % 60 }) : t('admin.seconds', { seconds: total });
  };

  return (
    <Panel
      title={t('admin.products')}
      note={status === 'ready' ? t('admin.neverViewed', { count: neverViewed }) : undefined}>
      <SegmentedButtons
        value={order}
        onValueChange={(value) => setOrder(value as typeof order)}
        buttons={[
          { value: 'most', label: t('admin.mostViewed') },
          { value: 'least', label: t('admin.leastViewed') },
        ]}
      />
      {visible.length ? null : <Text variant="bodyMedium">{t('admin.productsEmpty')}</Text>}
      {visible.map((p) => (
        <BarRow
          key={p.productId}
          label={p.name}
          value={t('admin.views', { count: p.views })}
          ratio={p.views / top}
          detail={t('admin.productDetail', {
            clicks: formatNumber(p.clicks),
            time: time(p.seconds),
            sold: formatNumber(p.sold),
          })}
        />
      ))}
    </Panel>
  );
}
