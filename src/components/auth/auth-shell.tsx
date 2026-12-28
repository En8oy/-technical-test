import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Screen } from '@/components/ui';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';

import { BrandPanel } from './brand-panel';

/**
 * Layout for login / register / forgot-password.
 * Mobile: short brand card above the form. Tablet/desktop: animated brand panel on the left + centered form.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const { isWide } = useResponsive();

  if (!isWide) {
    return (
      <Screen width="narrow" edges={['bottom']}>
        <BrandPanel compact />
        {children}
      </Screen>
    );
  }

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={[styles.row, { backgroundColor: colors.background }]}>
      <BrandPanel />
      <View style={styles.formSide}>
        <Screen width="narrow" edges={[]} contentStyle={styles.formInner}>
          {children}
        </Screen>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row' },
  formSide: { flex: 1 },
  formInner: { justifyContent: 'center', maxWidth: 440 },
});
