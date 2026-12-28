import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button } from 'react-native-paper';

import { AuthHeader } from '@/components/auth-header';
import { AuthShell } from '@/components/auth-shell';
import { FormTextInput } from '@/components/form';
import { Spacing } from '@/constants/theme';
import { requestPasswordReset } from '@/data/auth';
import { forgotPasswordSchema, type ForgotPasswordForm } from '@/lib/schemas';

export default function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const [sentTo, setSentTo] = useState<string>();
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ForgotPasswordForm>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: '' } });

  const onSubmit = handleSubmit(async ({ email }) => {
    await requestPasswordReset(email);
    setSentTo(email);
  });

  if (sentTo) {
    return (
      <AuthShell>
        <AuthHeader
          icon="email-check-outline"
          title={t('auth.forgot.sentTitle')}
          subtitle={t('auth.forgot.sentBody', { email: sentTo })}
        />
        <Button mode="contained" onPress={() => router.replace('/login')} contentStyle={styles.cta}>
          {t('auth.forgot.backToLogin')}
        </Button>
        <Button onPress={() => setSentTo(undefined)}>{t('auth.forgot.useOtherEmail')}</Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <AuthHeader icon="lock-reset" title={t('auth.forgot.title')} subtitle={t('auth.forgot.subtitle')} />
      <View style={styles.form}>
        <FormTextInput
          control={control}
          name="email"
          label={t('auth.email')}
          icon="email-outline"
          keyboardType="email-address"
          autoCapitalize="none"
          onSubmitEditing={() => onSubmit()}
        />
        <Button
          mode="contained"
          onPress={() => onSubmit()}
          loading={isSubmitting}
          disabled={isSubmitting}
          contentStyle={styles.cta}>
          {t('auth.forgot.submit')}
        </Button>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({ form: { gap: Spacing.sm }, cta: { paddingVertical: Spacing.xs } });
