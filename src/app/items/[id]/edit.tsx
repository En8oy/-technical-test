import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ItemForm } from '@/components/items';
import { DetailSkeleton } from '@/components/screen-skeletons';
import { useToast } from '@/components/toast';
import { EmptyState, ErrorState } from '@/components/ui';
import { itemsRepo } from '@/data/items';
import { useRepositoryItem } from '@/hooks/use-repository-item';
import { errorMessage } from '@/lib/errors';

/** EDIT: TEMPLATE PAGE. Loads the item, prefills the form, repository.update → back. */
export default function EditItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const toast = useToast();
  const { data: item, loading, error, reload } = useRepositoryItem(itemsRepo, id);

  if (loading && !item) return <DetailSkeleton />;
  if (error) return <ErrorState message={errorMessage(error)} onRetry={reload} />;
  if (!item)
    return (
      <EmptyState icon="help-circle-outline" title={t('nav.notFound')} message={t('details.notFoundMessage', { id })} />
    );

  const { id: _id, createdAt: _createdAt, ...values } = item;
  return (
    <ItemForm
      defaultValues={values}
      submitLabel={t('common.save')}
      onSubmit={async (next) => {
        try {
          await itemsRepo.update(item.id, next);
          toast(t('items.updated'));
          if (router.canGoBack()) router.back();
          else router.replace({ pathname: '/details/[id]', params: { id: item.id } });
        } catch (e) {
          toast(errorMessage(e));
        }
      }}
    />
  );
}
