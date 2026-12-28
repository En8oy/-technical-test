import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, TextInput } from 'react-native-paper';

import { FormTextInput } from '@/components/form';
import { useToast } from '@/components/toast';
import { Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useAppStore } from '@/data/store';
import { errorMessage } from '@/lib/errors';
import { profileSchema, type ProfileForm } from '@/lib/schemas';

export default function EditProfileScreen() {
  const { t } = useTranslation();
  const { user, updateProfile } = useAppStore();
  const toast = useToast();
  const {
    control,
    handleSubmit,
    formState: { isSubmitting, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', phone: user?.phone ?? '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await updateProfile(values);
      toast(t('profile.updated'));
      router.back();
    } catch (e) {
      toast(errorMessage(e));
    }
  });

  return (
    <Screen
      width="narrow"
      footer={
        <Button
          mode="contained"
          onPress={() => onSubmit()}
          loading={isSubmitting}
          disabled={!isDirty || isSubmitting}
          contentStyle={styles.cta}>
          {t('common.save')}
        </Button>
      }>
      <View style={styles.form}>
        <FormTextInput control={control} name="name" label={t('auth.fullName')} icon="account-outline" />
        <FormTextInput
          control={control}
          name="phone"
          label={t('profile.phone')}
          icon="phone-outline"
          keyboardType="phone-pad"
          maxLength={10}
          hint={t('profile.phoneHint')}
        />
        <TextInput
          mode="outlined"
          label={t('auth.email')}
          value={user?.email}
          disabled
          left={<TextInput.Icon icon="email-outline" />}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ form: { gap: Spacing.sm }, cta: { paddingVertical: Spacing.xs } });
