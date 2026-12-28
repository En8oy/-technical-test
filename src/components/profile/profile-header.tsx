import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Avatar, Button, Card, Chip, Text } from 'react-native-paper';

import { ROLES } from '@/config/access';
import { Spacing } from '@/constants/theme';
import type { User } from '@/data/auth';
import { useAccess } from '@/hooks/use-access';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, initials } from '@/lib/format';

type Props = { user: User | null; onEdit: () => void; wide?: boolean };

/** Profile summary. Phones: centered card. Tablet/desktop: cover banner + avatar, details and action in a row. */
export function ProfileHeader({ user, onEdit, wide }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const since = user?.createdAt ? t('profile.memberSince', { date: formatDate(user.createdAt) }) : null;
  const { role } = useAccess();
  const roleChip = role ? (
    <Chip compact icon={ROLES[role].icon} style={styles.role}>
      {t(`roles.${role}`)}
    </Chip>
  ) : null;
  const avatar = (size: number) => <Avatar.Text size={size} label={initials(user?.name)} color={colors.primaryText} />;
  const editButton = (
    <Button mode="outlined" icon="pencil-outline" onPress={onEdit}>
      {t('profile.editProfile')}
    </Button>
  );

  if (!wide) {
    return (
      <Card mode="elevated">
        <Card.Content style={styles.centered}>
          {avatar(72)}
          <Text variant="titleLarge" style={styles.bold}>
            {user?.name}
          </Text>
          <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
            {user?.email}
          </Text>
          {since ? (
            <Text variant="bodySmall" style={{ color: colors.textMuted }}>
              {since}
            </Text>
          ) : null}
          {roleChip}
          <View style={styles.editMobile}>{editButton}</View>
        </Card.Content>
      </Card>
    );
  }

  return (
    <Card mode="elevated" style={styles.clip}>
      <View style={[styles.cover, { backgroundColor: colors.primary }]} />
      <View style={styles.row}>
        <View style={[styles.avatarRing, { backgroundColor: colors.surface }]}>{avatar(96)}</View>
        <View style={styles.details}>
          <View style={styles.nameRow}>
            <Text variant="headlineSmall" style={styles.bold}>
              {user?.name}
            </Text>
            {roleChip}
          </View>
          <Text variant="bodyLarge" style={{ color: colors.textSecondary }}>
            {user?.email}
          </Text>
          {since ? (
            <Text variant="bodySmall" style={{ color: colors.textMuted }}>
              {since}
            </Text>
          ) : null}
        </View>
        <View style={styles.editWide}>{editButton}</View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  bold: { fontWeight: '700' },
  centered: { alignItems: 'center', gap: Spacing.xs, paddingVertical: Spacing.lg },
  editMobile: { marginTop: Spacing.sm },
  clip: { overflow: 'hidden' },
  cover: { height: 112 },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start', // avatar overlaps the cover; text starts below it
    gap: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    marginTop: -48,
  },
  avatarRing: { borderRadius: 999, padding: 4 },
  details: { flex: 1, gap: 2, marginTop: 48 + Spacing.md },
  editWide: { marginTop: 48 + Spacing.md },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' },
  role: { alignSelf: 'center' },
});
