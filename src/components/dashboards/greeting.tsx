import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Chip, Text } from 'react-native-paper';

import { ROLES } from '@/config/access';
import { Spacing } from '@/constants/theme';
import { useAppStore } from '@/data/store';
import { useAccess } from '@/hooks/use-access';
import { useTheme } from '@/hooks/use-theme';

/** "Good evening, Demo 👋" + subtitle + role chip. Shared by every role's home. */
export function Greeting({ subtitle }: { subtitle?: string }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { user } = useAppStore();
  const { role } = useAccess();
  const hour = new Date().getHours();
  const greeting = t(
    hour < 12 ? 'home.greetingMorning' : hour < 19 ? 'home.greetingAfternoon' : 'home.greetingEvening',
  );

  return (
    <View style={styles.row}>
      <View style={styles.flex}>
        <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
          {greeting},
        </Text>
        <Text variant="headlineSmall" style={styles.bold}>
          {user?.name.split(' ')[0]} 👋
        </Text>
        {subtitle ? (
          <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {role ? (
        <Chip compact icon={ROLES[role].icon} style={styles.chip}>
          {t(`roles.${role}`)}
        </Chip>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md },
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  chip: { marginTop: Spacing.xs },
});
