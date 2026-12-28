import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/components/ui';

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <EmptyState
      icon="compass-off-outline"
      title={t('states.notFoundTitle')}
      actionLabel={t('common.goHome')}
      onAction={() => router.replace('/')}
    />
  );
}
