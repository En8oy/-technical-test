import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Text } from 'react-native-paper';

import { AuthHeader } from '@/components/auth-header';
import { AuthShell } from '@/components/auth-shell';
import { FormTextInput } from '@/components/form';
import { ROLES } from '@/config/access';
import { brand } from '@/config/brand';
import { Spacing } from '@/constants/theme';
import { useAppStore } from '@/data/store';
import { useResponsive } from '@/hooks/use-responsive';
import { errorMessage } from '@/lib/errors';
import { loginSchema, type LoginForm } from '@/lib/schemas';

export default function LoginScreen() {
  const { t } = useTranslation();
  const { signIn } = useAppStore();
  const { isWide } = useResponsive();
  const [serverError, setServerError] = useState<unknown>();
  const {
    control,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setServerError(undefined);
    try {
      await signIn(email, password); // guard flips → router moves to (tabs)
    } catch (e) {
      setServerError(e);
    }
  });

  /** Demo accounts (one per role, brand.demoUsers): fill the form and sign in. */
  const signInAsDemo = (demo: (typeof brand.demoUsers)[number]) => {
    setValue('email', demo.email, { shouldValidate: true });
    setValue('password', demo.password, { shouldValidate: true });
    onSubmit();
  };

  return (
    <AuthShell>
      {isWide ? (
        <AuthHeader icon="login" title={t('auth.login.title')} subtitle={t('auth.login.subtitle')} />
      ) : (
        <AuthHeader title={brand.name} subtitle={t('brand.tagline')} />
      )}

      <View style={styles.form}>
        <FormTextInput
          control={control}
          name="email"
          label={t('auth.email')}
          icon="email-outline"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />
        <FormTextInput
          control={control}
          name="password"
          label={t('auth.password')}
          icon="lock-outline"
          password
          autoComplete="current-password"
          textContentType="password"
          onSubmitEditing={() => onSubmit()}
          returnKeyType="go"
        />

        <Button compact style={styles.forgot} onPress={() => router.push('/forgot-password')}>
          {t('auth.login.forgot')}
        </Button>

        {serverError ? (
          <HelperText type="error" visible style={styles.center}>
            {errorMessage(serverError)}
          </HelperText>
        ) : null}

        <Button
          mode="contained"
          onPress={() => onSubmit()}
          loading={isSubmitting}
          disabled={isSubmitting}
          contentStyle={styles.cta}>
          {t('auth.login.submit')}
        </Button>
        <Text variant="labelMedium" style={styles.demoLabel}>
          {t('auth.login.useDemo')}
        </Text>
        <View style={styles.demoRow}>
          {brand.demoUsers.map((demo) => (
            <Button
              key={demo.role}
              mode="outlined"
              icon={ROLES[demo.role].icon}
              onPress={() => signInAsDemo(demo)}
              disabled={isSubmitting}
              style={styles.flex}
              contentStyle={styles.cta}>
              {t(`roles.${demo.role}`)}
            </Button>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <Text variant="bodyMedium">{t('auth.login.noAccount')}</Text>
        <Link href="/register" asChild>
          <Button compact>{t('auth.login.signUp')}</Button>
        </Link>
      </View>
      <Link href="/terms" asChild>
        <Button compact textColor="gray" labelStyle={styles.small}>
          {t('auth.login.legalLinks')}
        </Button>
      </Link>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  demoLabel: { textAlign: 'center', opacity: 0.7, marginTop: 4 },
  demoRow: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  form: { gap: Spacing.sm },
  forgot: { alignSelf: 'flex-end' },
  cta: { paddingVertical: Spacing.xs },
  center: { textAlign: 'center' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  small: { fontSize: 12 },
});
