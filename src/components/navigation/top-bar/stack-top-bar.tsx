import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, type Href } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';

import { Spacing } from '@/constants/theme';
import { isAdmin } from '@/data/auth';
import { useAppStore } from '@/data/store';
import { useCart } from '@/hooks/use-cart';
import { ContentWidth, useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';

import { ADMIN_TABS } from '../admin-tabs';
import { useHeaderPalette } from '../palette';
import { TopBar } from './app-top-bar';
import type { TopTab } from './top-tabs';

/**
 * Header of the screens outside the tabs (product, sign in, stats…) on tablet/desktop: the navigation of the
 * store (or the admin area) stays in place, with a row below to go back and the actions of the screen.
 * Without `title` and `actions` there is no row: sign-in screens already show their own title.
 */
export function StackTopBar({ title, actions }: { title?: string; actions?: ReactNode }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const palette = useHeaderPalette();
  const { gutter, isDesktop } = useResponsive();
  const { count } = useCart();
  const admin = isAdmin(useAppStore().user);

  const tab = (
    href: Href,
    label: string,
    icon: ComponentProps<typeof MaterialCommunityIcons>['name'],
    badge?: number,
  ): TopTab => ({
    key: String(href),
    label,
    badge,
    icon: <MaterialCommunityIcons name={icon} size={20} color={palette.muted} />,
    onPress: () => router.dismissTo(href),
  });

  return (
    <View style={{ backgroundColor: colors.background }}>
      <TopBar
        tabs={
          admin
            ? ADMIN_TABS.map(({ href, labelKey, icon }) => tab(href, t(labelKey), icon))
            : [
                tab('/', t('nav.catalog'), 'storefront-outline'),
                tab('/cart', t('nav.cart'), 'cart-outline', count || undefined),
                tab('/profile', t('nav.profile'), 'account-outline'),
              ]
        }
        activeIndex={-1}
        compact={!isDesktop}
      />
      {title || actions ? (
        <View style={[styles.row, { maxWidth: ContentWidth.wide, paddingHorizontal: gutter }]}>
          <IconButton
            icon="arrow-left"
            style={styles.back}
            // Opened from a shared link there is nothing to go back to
            onPress={() => (router.canGoBack() ? router.back() : router.replace(admin ? '/admin' : '/'))}
            accessibilityLabel={t('nav.back')}
          />
          <Text variant="titleMedium" numberOfLines={1} style={styles.title}>
            {title}
          </Text>
          {actions}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { width: '100%', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', paddingTop: Spacing.sm },
  back: { margin: 0, marginLeft: -Spacing.md, width: 44, height: 44 },
  title: { flex: 1 },
});
