import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { Avatar, IconButton, Text } from 'react-native-paper';

import { brand } from '@/config/brand';
import { Spacing } from '@/constants/theme';
import { useAppStore } from '@/data/store';
import { useSignOut } from '@/hooks/use-sign-out';
import { useTheme } from '@/hooks/use-theme';
import { initials } from '@/lib/format';

import { useSidebarPalette } from '../palette';

/** Signed-in user at the bottom of the sidebar: opens Profile; theme toggle + sign out when expanded. */
export function SidebarUserCard({ collapsed }: { collapsed?: boolean }) {
  const { t } = useTranslation();
  const palette = useSidebarPalette();
  const { isDark } = useTheme();
  const { user, setThemeMode } = useAppStore();
  const signOut = useSignOut();
  const inverted = brand.sidebar.variant === 'primary';
  if (!user) return null;

  return (
    <View style={[styles.card, { borderTopColor: palette.border }, collapsed && styles.center]}>
      <Pressable
        onPress={() => router.navigate('/profile')}
        accessibilityRole="button"
        accessibilityLabel={t('nav.profile')}
        style={styles.info}>
        <Avatar.Text
          size={36}
          label={initials(user.name)}
          color={inverted ? palette.bg : palette.activeFg}
          style={{ backgroundColor: inverted ? palette.fg : palette.activeBg }}
        />
        {collapsed ? null : (
          <View style={styles.flex}>
            <Text variant="labelLarge" numberOfLines={1} style={{ color: palette.fg }}>
              {user.name}
            </Text>
            <Text variant="bodySmall" numberOfLines={1} style={{ color: palette.muted }}>
              {user.email}
            </Text>
          </View>
        )}
      </Pressable>
      {collapsed ? null : (
        <>
          <IconButton
            icon={isDark ? 'white-balance-sunny' : 'weather-night'}
            size={20}
            iconColor={palette.muted}
            onPress={() => setThemeMode(isDark ? 'light' : 'dark')}
            accessibilityLabel={t('nav.toggleTheme')}
          />
          <IconButton
            icon="logout"
            size={20}
            iconColor={palette.muted}
            onPress={signOut}
            accessibilityLabel={t('profile.logout')}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.md,
  },
  center: { justifyContent: 'center', alignItems: 'center' },
  info: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.xs },
  flex: { flex: 1 },
});
