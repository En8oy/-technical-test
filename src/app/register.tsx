import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Text } from 'react-native-paper';

import { AuthHeader } from '@/components/auth-header';
import { AuthShell } from '@/components/auth-shell';
import { FormCheckbox, FormTextInput } from '@/components/form';
import { useToast } from '@/components/toast';
import { Spacing } from '@/constants/theme';
import { useAppStore } from '@/data/store';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';
import { registerSchema, type RegisterForm } from '@/lib/schemas';

export default function RegisterScreen() {
  const { t } = useTranslation();
  const { signUp } = useAppStore();
  const toast = useToast();
  const { colors } = useTheme();
  const [serverError, setServerError] = useState<unknown>();
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', acceptTerms: false },
  });

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    setServerError(undefined);
    try {
      await signUp({ name, email, password });
      toast(t('auth.register.welcome', { name: name.split(' ')[0] }));
    } catch (e) {
      setServerError(e);
    }
  });

  const link = { color: colors.primary };

  return (
    <AuthShell>
      <AuthHeader icon="account-plus-outline" title={t('auth.register.title')} subtitle={t('auth.register.subtitle')} />
      <View style={styles.form}>
        <FormTextInput
          control={control}
          name="name"
          label={t('auth.fullName')}
          icon="account-outline"
          autoComplete="name"
        />
        <FormTextInput
          control={control}
          name="email"
          label={t('auth.email')}
          icon="email-outline"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <FormTextInput
          control={control}
          name="password"
          label={t('auth.password')}
          icon="lock-outline"
          password
          autoComplete="new-password"
          hint={t('auth.register.passwordHint')}
        />
        <FormTextInput
          control={control}
          name="confirmPassword"
          label={t('auth.confirmPassword')}
          icon="lock-check-outline"
          password
        />
        <FormCheckbox
          control={control}
          name="acceptTerms"
          label={
            <Text>
              {t('auth.register.acceptPrefix')}
              <Text style={link} onPress={() => router.push('/terms')}>
                {t('auth.register.terms')}
              </Text>
              {t('auth.register.and')}
              <Text style={link} onPress={() => router.push('/privacy')}>
                {t('auth.register.privacy')}
              </Text>
            </Text>
          }
        />
        {serverError ? (
          <HelperText type="error" visible>
            {errorMessage(serverError)}
          </HelperText>
        ) : null}
        <Button
          mode="contained"
          onPress={() => onSubmit()}
          loading={isSubmitting}
          disabled={isSubmitting}
          contentStyle={styles.cta}>
          {t('auth.register.submit')}
        </Button>
        <Button onPress={() => router.replace('/login')}>{t('auth.register.haveAccount')}</Button>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.sm },
  cta: { paddingVertical: Spacing.xs },
});
