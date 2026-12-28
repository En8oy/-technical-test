import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { Avatar, Button, Divider, Icon, Menu, Text } from 'react-native-paper';

import { brand } from '@/config/brand';
import { Radius, Spacing } from '@/constants/theme';
import { isAdmin } from '@/data/auth';
import { useAppStore } from '@/data/store';
import { useTheme } from '@/hooks/use-theme';
import { initials } from '@/lib/format';

import { useHeaderPalette } from '../palette';

/** Guests: sign-in button. Signed in: avatar button that opens a menu: user info, Profile, secondary links (brand.navigation.links), sign out. */
export function UserMenu({ compact }: { compact?: boolean }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const palette = useHeaderPalette();
  const { user, signOut } = useAppStore();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  if (!user)
    return (
      <Button mode="outlined" compact onPress={() => router.navigate('/login')} contentStyle={styles.signIn}>
        {t('auth.login.submit')}
      </Button>
    );

  const go = (href: Parameters<typeof router.push>[0]) => {
    setOpen(false);
    router.push(href);
  };
  const inverted = brand.header.variant === 'primary';

  return (
    <Menu
      visible={open}
      onDismiss={() => setOpen(false)}
      anchorPosition="bottom"
      contentStyle={[styles.menu, { backgroundColor: colors.surface }]}
      anchor={
        <Pressable
          onPress={() => setOpen(true)}
          onHoverIn={() => setHovered(true)}
          onHoverOut={() => setHovered(false)}
          accessibilityRole="button"
          accessibilityLabel={t('nav.account')}
          accessibilityState={{ expanded: open }}
          style={[styles.anchor, { backgroundColor: hovered || open ? palette.hoverBg : 'transparent' }]}>
          <Avatar.Text
            size={34}
            label={initials(user.name)}
            color={inverted ? palette.bg : palette.activeFg}
            style={{ backgroundColor: inverted ? palette.fg : palette.activeBg }}
          />
          {compact ? null : (
            <Text variant="labelLarge" numberOfLines={1} style={[styles.name, { color: palette.fg }]}>
              {user.name.split(' ')[0]}
            </Text>
          )}
          <Icon source={open ? 'chevron-up' : 'chevron-down'} size={18} color={palette.muted} />
        </Pressable>
      }>
      <View style={styles.header}>
        <Text variant="titleSmall" numberOfLines={1} style={styles.bold}>
          {user.name}
        </Text>
        <Text variant="bodySmall" numberOfLines={1} style={{ color: colors.textSecondary }}>
          {user.email}
        </Text>
      </View>
      <Divider />
      <Menu.Item leadingIcon="account-outline" title={t('nav.profile')} onPress={() => go('/profile')} />
      {isAdmin(user) ? (
        <Menu.Item leadingIcon="chart-bar" title={t('admin.title')} onPress={() => go('/admin')} />
      ) : null}
      {brand.navigation.links.map((l) => (
        <Menu.Item key={l.href} leadingIcon={l.icon} title={t(l.labelKey)} onPress={() => go(l.href)} />
      ))}
      <Divider />
      <Menu.Item
        leadingIcon="logout"
        title={t('profile.logout')}
        titleStyle={{ color: colors.danger }}
        onPress={() => {
          setOpen(false);
          signOut();
        }}
      />
    </Menu>
  );
}

const styles = StyleSheet.create({
  signIn: { height: 40, paddingHorizontal: Spacing.sm },
  anchor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingLeft: 4,
    paddingRight: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  name: { maxWidth: 120 },
  menu: { minWidth: 240, borderRadius: Radius.md },
  header: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  bold: { fontWeight: '700' },
});
