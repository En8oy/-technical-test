import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ItemForm } from '@/components/items';
import { useToast } from '@/components/toast';
import { itemsRepo } from '@/data/items';
import { errorMessage } from '@/lib/errors';

/** CREATE: TEMPLATE PAGE. Form → repository.create → toast → open the new item. */
export default function NewItemScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  return (
    <ItemForm
      submitLabel={t('items.create')}
      onSubmit={async (values) => {
        try {
          const item = await itemsRepo.create(values);
          toast(t('items.created'));
          router.replace({ pathname: '/details/[id]', params: { id: item.id } });
        } catch (e) {
          toast(errorMessage(e));
        }
      }}
    />
  );
}
