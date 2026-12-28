import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SegmentedButtons, Text } from 'react-native-paper';

import { PressableScale } from '@/components/motion';
import type { ProductStats as Stats } from '@/data/analytics';
import { useCatalog } from '@/hooks/use-catalog';

import { openProductReport } from './admin-product-card';
import { BarRow } from './bar-row';
import { Panel } from './panel';
import { useProductSummary } from './use-product-summary';

const LIMIT = 8;

/** Which products attract shoppers and which ones they skip. */
export function ProductStats({ products }: { products: Stats[] }) {
  const { t } = useTranslation();
  const summary = useProductSummary();
  const { products: catalog, status } = useCatalog();
  const [order, setOrder] = useState<'most' | 'least'>('most');
  const top = Math.max(1, ...products.map((p) => p.views));
  const visible = (order === 'most' ? products : [...products].reverse()).slice(0, LIMIT);
  const viewed = new Set(products.filter((p) => p.views > 0).map((p) => p.productId));
  const neverViewed = catalog.filter((p) => !viewed.has(p.id)).length;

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
        <PressableScale
          key={p.productId}
          hoverScale={1}
          onPress={() => openProductReport(p.productId)}
          accessibilityRole="link"
          accessibilityLabel={p.name}>
          <BarRow
            label={p.name}
            value={t('admin.views', { count: p.views })}
            ratio={p.views / top}
            detail={summary(p)}
          />
        </PressableScale>
      ))}
    </Panel>
  );
}
