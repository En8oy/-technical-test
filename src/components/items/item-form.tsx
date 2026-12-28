import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';

import {
  FormChips,
  FormDateInput,
  FormImagePicker,
  FormNumberInput,
  FormRadioGroup,
  FormSelect,
  FormSwitch,
  FormTextInput,
} from '@/components/form';
import { FadeInView } from '@/components/motion';
import { Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { ITEM_CATEGORIES, ITEM_CONDITIONS, ITEM_TAGS } from '@/data/items';
import { useResponsive } from '@/hooks/use-responsive';
import { currencySymbol, toISODate } from '@/lib/format';
import { itemFormSchema, type ItemForm as ItemFormValues } from '@/lib/schemas';

const CATEGORY_ICONS = { a: 'shape-outline', b: 'cube-outline', c: 'star-outline' } as const;

const EMPTY: Partial<ItemFormValues> = {
  title: '',
  tags: [],
  stock: 1,
  releaseDate: toISODate(new Date()),
  active: true,
  image: '',
  description: '',
};

type Props = {
  defaultValues?: ItemFormValues;
  submitLabel: string;
  onSubmit: (values: ItemFormValues) => Promise<void>;
};

/** Create / edit form for an Item. Reference for every form-kit field wired to Zod + RHF. */
export function ItemForm({ defaultValues, submitLabel, onSubmit }: Props) {
  const { t } = useTranslation();
  const { isWide } = useResponsive();
  const { control, handleSubmit, formState } = useForm<ItemFormValues>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: defaultValues ?? (EMPTY as ItemFormValues),
  });
  const submit = handleSubmit(onSubmit);

  const button = (
    <Button
      mode="contained"
      icon="check"
      onPress={() => submit()}
      loading={formState.isSubmitting}
      disabled={formState.isSubmitting}
      contentStyle={styles.buttonContent}>
      {submitLabel}
    </Button>
  );

  const basics = (
    <Section title={t('items.sections.basics')} index={0}>
      <FormTextInput control={control} name="title" label={t('items.fields.title')} />
      <FormSelect
        control={control}
        name="category"
        label={t('items.fields.category')}
        icon="shape-outline"
        options={ITEM_CATEGORIES.map((c) => ({ value: c, label: t(`items.categories.${c}`), icon: CATEGORY_ICONS[c] }))}
      />
      <FormRadioGroup
        control={control}
        name="condition"
        label={t('items.fields.condition')}
        options={ITEM_CONDITIONS.map((c) => ({ value: c, label: t(`items.conditions.${c}`) }))}
      />
      <FormTextInput
        control={control}
        name="description"
        label={t('items.fields.description')}
        multiline
        numberOfLines={4}
        style={styles.multiline}
      />
    </Section>
  );

  const pricing = (
    <Section title={t('items.sections.pricing')} index={1}>
      <View style={styles.row}>
        <View style={styles.flex}>
          <FormNumberInput
            control={control}
            name="price"
            label={t('items.fields.price')}
            prefix={currencySymbol()}
            decimals={2}
          />
        </View>
        <View style={styles.flex}>
          <FormNumberInput control={control} name="stock" label={t('items.fields.stock')} step={1} min={0} max={999} />
        </View>
      </View>
      <FormDateInput control={control} name="releaseDate" label={t('items.fields.releaseDate')} />
    </Section>
  );

  const details = (
    <Section title={t('items.sections.details')} index={2}>
      <FormImagePicker control={control} name="image" label={t('items.fields.image')} />
      <FormChips
        control={control}
        name="tags"
        label={t('items.fields.tags')}
        hint={t('items.fields.tagsHint')}
        options={ITEM_TAGS.map((tag) => ({ value: tag, label: t(`items.tags.${tag}`) }))}
      />
      <FormSwitch
        control={control}
        name="active"
        label={t('items.fields.active')}
        description={t('items.fields.activeDescription')}
      />
    </Section>
  );

  return (
    <Screen width="wide" footer={isWide ? undefined : button}>
      {isWide ? (
        <View style={styles.columns}>
          <View style={styles.column}>{basics}</View>
          <View style={styles.column}>
            {pricing}
            {details}
            <View style={styles.inlineButton}>{button}</View>
          </View>
        </View>
      ) : (
        <View style={styles.column}>
          {basics}
          {pricing}
          {details}
        </View>
      )}
    </Screen>
  );
}

function Section({ title, index, children }: { title: string; index: number; children: ReactNode }) {
  return (
    <FadeInView index={index}>
      <Card mode="elevated">
        <Card.Content style={styles.section}>
          <Text variant="titleMedium" style={styles.bold}>
            {title}
          </Text>
          {children}
        </Card.Content>
      </Card>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: 'row', gap: Spacing.xl, alignItems: 'flex-start' },
  column: { flex: 1, gap: Spacing.lg },
  section: { gap: Spacing.md, paddingVertical: Spacing.sm },
  bold: { fontWeight: '700' },
  row: { flexDirection: 'row', gap: Spacing.md },
  flex: { flex: 1 },
  multiline: { minHeight: 110 },
  inlineButton: { alignSelf: 'flex-end', minWidth: 220 },
  buttonContent: { paddingVertical: Spacing.xs },
});
