import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, Divider, HelperText, Text } from 'react-native-paper';

import { AuthHeader, AuthShell } from '@/components/auth';
import { FormTextInput } from '@/components/form';
import { InstallButton } from '@/components/install';
import { FadeInView } from '@/components/motion';
import { brand } from '@/config/brand';
import { Spacing } from '@/constants/theme';
import { useAppStore } from '@/data/store';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';
import { loginSchema, type LoginForm } from '@/lib/schemas';

export default function LoginScreen() {
  const { t } = useTranslation();
  const { signIn } = useAppStore();
  const { colors } = useTheme();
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

  const signInAs = (account: { email: string; password: string }) => {
    setValue('email', account.email, { shouldValidate: true });
    setValue('password', account.password, { shouldValidate: true });
    onSubmit();
  };

  return (
    <AuthShell>
      <AuthHeader title={t('auth.login.title')} subtitle={t('auth.login.subtitle')} />

      <FadeInView index={2} style={styles.form}>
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
      </FadeInView>

      <FadeInView index={4} style={styles.form}>
        <View style={styles.divider}>
          <Divider style={styles.line} />
          <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
            {t('auth.login.orTryDemo')}
          </Text>
          <Divider style={styles.line} />
        </View>
        <Button
          mode="outlined"
          icon="account-outline"
          onPress={() => signInAs(brand.demoUser)}
          disabled={isSubmitting}
          contentStyle={styles.cta}>
          {t('auth.login.useDemo')}
        </Button>
        <Button
          mode="outlined"
          icon="chart-bar"
          onPress={() => signInAs(brand.demoAdmin)}
          disabled={isSubmitting}
          contentStyle={styles.cta}>
          {t('auth.login.useDemoAdmin')}
        </Button>
        <InstallButton mode="outlined" contentStyle={styles.cta} />
      </FadeInView>

      <View style={styles.footer}>
        <Text variant="bodyMedium">{t('auth.login.noAccount')}</Text>
        <Link href="/register" asChild>
          <Button compact>{t('auth.login.signUp')}</Button>
        </Link>
      </View>
      <Link href="/terms" asChild>
        <Button compact textColor={colors.textSecondary} labelStyle={styles.small}>
          {t('auth.login.legalLinks')}
        </Button>
      </Link>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.sm },
  forgot: { alignSelf: 'flex-end' },
  cta: { paddingVertical: Spacing.xs },
  center: { textAlign: 'center' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.xs },
  line: { flex: 1 },
  small: { fontSize: 12 },
});
