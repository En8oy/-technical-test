import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { Screen } from '@/components/ui';
import { brand } from '@/config/brand';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDate } from '@/lib/format';

type LegalSection = { title: string; body: string };

/** Renders a legal document from i18n (legal.<document>Intro + legal.<document>[]). */
export function LegalPage({ document }: { document: 'terms' | 'privacy' }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const sections = t(`legal.${document}`, { returnObjects: true }) as LegalSection[];

  return (
    <Screen>
      <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
        {t('legal.lastUpdated', { date: formatDate(brand.legal.updatedAt) })}
      </Text>
      <Text variant="bodyMedium">{t(`legal.${document}Intro`)}</Text>
      {sections.map((s, i) => (
        <View key={s.title} style={styles.section}>
          <Text variant="titleMedium" style={styles.bold}>
            {i + 1}. {s.title}
          </Text>
          <Text variant="bodyMedium" style={[styles.body, { color: colors.textSecondary }]}>
            {s.body}
          </Text>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.xs },
  bold: { fontWeight: '700' },
  body: { lineHeight: 22 },
});
