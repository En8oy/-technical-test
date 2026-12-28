import { StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

import { FadeInView } from '@/components/motion';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Title of an auth form. The brand is already in the panel next to it. */
export function AuthHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const { colors } = useTheme();
  return (
    <FadeInView style={styles.wrap}>
      <Text variant="headlineMedium" style={styles.title}>
        {title}
      </Text>
      {subtitle ? (
        <Text variant="bodyLarge" style={{ color: colors.textSecondary }}>
          {subtitle}
        </Text>
      ) : null}
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.xs },
  title: { fontWeight: '800' },
});
