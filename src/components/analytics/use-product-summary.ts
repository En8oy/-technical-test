import { useTranslation } from 'react-i18next';

import type { ProductStats } from '@/data/analytics';
import { formatNumber } from '@/lib/format';

/** "35 s" · "2 min 5 s" */
export function useDuration() {
  const { t } = useTranslation();
  return (total: number) => {
    const minutes = Math.floor(total / 60);
    return minutes ? t('admin.minutes', { minutes, seconds: total % 60 }) : t('admin.seconds', { seconds: total });
  };
}

/** Clicks, time on screen and units sold in one line. */
export function useProductSummary() {
  const { t } = useTranslation();
  const duration = useDuration();
  return ({ clicks, seconds, sold }: ProductStats) =>
    t('admin.productDetail', { clicks: formatNumber(clicks), time: duration(seconds), sold: formatNumber(sold) });
}
