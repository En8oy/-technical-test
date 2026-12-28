import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, Icon, IconButton, Text } from 'react-native-paper';

import { Radius, Spacing } from '@/constants/theme';
import { useAppStore } from '@/data/store';
import { useInstallPrompt } from '@/hooks/use-install-prompt';
import { useTheme } from '@/hooks/use-theme';

import { InstallSheet } from './install-sheet';

/** Invites to install the store as an app. Hidden on native, once installed and after closing it. */
export function InstallBanner() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { available, canInstall, device, install } = useInstallPrompt();
  const { installBannerDismissed, dismissInstallBanner } = useAppStore();
  const [showSteps, setShowSteps] = useState(false);

  if (!available || installBannerDismissed) return null;

  return (
    <View style={[styles.root, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.top}>
        <Icon source="cellphone-arrow-down" size={28} color={colors.primaryText} />
        <View style={styles.text}>
          <Text variant="titleSmall" style={styles.title}>
            {t('pwa.install')}
          </Text>
          <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
            {t('pwa.installDescription')}
          </Text>
        </View>
        <IconButton
          icon="close"
          size={20}
          style={styles.close}
          onPress={dismissInstallBanner}
          accessibilityLabel={t('pwa.dismiss')}
        />
      </View>
      <View style={styles.actions}>
        {canInstall ? (
          <Button mode="contained" contentStyle={styles.button} onPress={() => install()}>
            {t('pwa.installNow')}
          </Button>
        ) : null}
        <Button
          mode={canInstall ? 'text' : 'contained-tonal'}
          contentStyle={styles.button}
          onPress={() => setShowSteps(true)}>
          {t('pwa.howTo')}
        </Button>
      </View>
      <InstallSheet visible={showSteps} onDismiss={() => setShowSteps(false)} device={device} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.md,
    margin: Spacing.xs,
    gap: Spacing.sm,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  text: { flex: 1 },
  title: { fontWeight: '700' },
  close: { margin: 0, width: 44, height: 44 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  button: { height: 44 },
});
