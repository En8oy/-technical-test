import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Divider, List, SegmentedButtons, Text } from 'react-native-paper';

import { ProfileHeader } from '@/components/profile/profile-header';
import { ConfirmDialog, Screen, Section } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { isAdmin } from '@/data/auth';
import { useAppStore, type ThemeMode } from '@/data/store';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import { LANGUAGES, type Language, type LanguagePreference } from '@/i18n';

/** Profile: phones = single column; tablet/desktop = banner header + preferences | account columns. */
export default function ProfileScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const { user, signOut, themeMode, setThemeMode, language, setLanguage } = useAppStore();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const languageOptions = [
    { value: 'system', label: t('profile.languageSystem'), icon: 'translate' },
    ...(Object.keys(LANGUAGES) as Language[]).map((code) => ({ value: code, label: LANGUAGES[code].label })),
  ];

  const preferences = (
    <>
      <Section title={t('profile.appearance')}>
        <Card mode="elevated">
          <Card.Content>
            <SegmentedButtons
              value={themeMode}
              onValueChange={(v) => setThemeMode(v as ThemeMode)}
              buttons={[
                { value: 'system', label: t('profile.themeSystem'), icon: 'cellphone' },
                { value: 'light', label: t('profile.themeLight'), icon: 'white-balance-sunny' },
                { value: 'dark', label: t('profile.themeDark'), icon: 'weather-night' },
              ]}
            />
          </Card.Content>
        </Card>
      </Section>
      <Section title={t('profile.language')}>
        <Card mode="elevated">
          <Card.Content>
            <SegmentedButtons
              value={language}
              onValueChange={(v) => setLanguage(v as LanguagePreference)}
              buttons={languageOptions}
            />
          </Card.Content>
        </Card>
      </Section>
    </>
  );

  const account = (
    <>
      {isAdmin(user) ? (
        <Section title={t('admin.section')}>
          <Card mode="elevated">
            <List.Item
              title={t('admin.title')}
              description={t('admin.description')}
              left={(p) => <List.Icon {...p} icon="chart-box-outline" />}
              right={(p) => <List.Icon {...p} icon="chevron-right" />}
              onPress={() => router.push('/admin')}
            />
          </Card>
        </Section>
      ) : null}
      {user ? (
        <Section title={t('profile.account')}>
          <Card mode="elevated">
            <List.Item
              title={t('profile.phone')}
              description={user.phone || t('profile.notSet')}
              left={(p) => <List.Icon {...p} icon="phone-outline" />}
            />
            <Divider />
            <List.Item
              title={t('auth.email')}
              description={user.email}
              left={(p) => <List.Icon {...p} icon="email-outline" />}
            />
          </Card>
        </Section>
      ) : null}
      <Section title={t('profile.legal')}>
        <Card mode="elevated">
          <List.Item
            title={t('nav.terms')}
            left={(p) => <List.Icon {...p} icon="file-document-outline" />}
            right={(p) => <List.Icon {...p} icon="chevron-right" />}
            onPress={() => router.push('/terms')}
          />
          <Divider />
          <List.Item
            title={t('nav.privacy')}
            left={(p) => <List.Icon {...p} icon="shield-lock-outline" />}
            right={(p) => <List.Icon {...p} icon="chevron-right" />}
            onPress={() => router.push('/privacy')}
          />
        </Card>
      </Section>
    </>
  );

  const version = (
    <Text variant="bodySmall" style={[styles.version, { color: colors.textMuted }]}>
      {t('common.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}
    </Text>
  );
  const logoutButton = user ? (
    <Button mode="contained-tonal" icon="logout" textColor={colors.danger} onPress={() => setConfirmLogout(true)}>
      {t('profile.logout')}
    </Button>
  ) : null;

  return (
    <Screen width={isWide ? 'wide' : 'narrow'}>
      {user ? (
        <ProfileHeader user={user} wide={isWide} onEdit={() => router.push('/edit-profile')} />
      ) : (
        <Card mode="elevated">
          <Card.Content style={styles.guest}>
            <Text variant="titleMedium">{t('account.guestTitle')}</Text>
            <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
              {t('account.guestMessage')}
            </Text>
            <Button mode="outlined" onPress={() => router.push('/login')}>
              {t('auth.login.submit')}
            </Button>
          </Card.Content>
        </Card>
      )}

      {isWide ? (
        <View style={styles.columns}>
          <View style={styles.column}>{preferences}</View>
          <View style={styles.column}>{account}</View>
        </View>
      ) : (
        <>
          {preferences}
          {account}
        </>
      )}

      <View style={isWide ? styles.footerWide : styles.footerMobile}>
        {isWide ? version : logoutButton}
        {isWide ? logoutButton : version}
      </View>

      <ConfirmDialog
        visible={confirmLogout}
        onDismiss={() => setConfirmLogout(false)}
        title={t('profile.logoutConfirmTitle')}
        message={t('profile.logoutConfirmBody')}
        confirmLabel={t('profile.logout')}
        tone="danger"
        onConfirm={signOut}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  guest: { gap: Spacing.sm, alignItems: 'flex-start' },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.xl },
  column: { flex: 1, gap: Spacing.lg },
  footerMobile: { gap: Spacing.md, alignItems: 'stretch' },
  footerWide: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  version: { textAlign: 'center' },
});
