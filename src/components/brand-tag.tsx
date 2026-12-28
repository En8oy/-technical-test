import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

import { Radius, Spacing } from '@/constants/theme';
import { isAdmin } from '@/data/auth';
import { useAppStore } from '@/data/store';
import { useTheme } from '@/hooks/use-theme';

/** Tag beside the brand: the admin area, or "Demo" so nobody takes the store for the official site. */
export function BrandTag({ color }: { color?: string }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { user } = useAppStore();
  const tint = color ?? colors.primary;
  return (
    <Text variant="labelMedium" style={[styles.tag, { color: tint, borderColor: tint }]}>
      {t(isAdmin(user) ? 'admin.badge' : 'brand.demoTag')}
    </Text>
  );
}

const styles = StyleSheet.create({
  tag: { borderWidth: 1, borderRadius: Radius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
});
