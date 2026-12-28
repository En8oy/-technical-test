import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { SegmentedButtons, Text } from 'react-native-paper';

import { Sheet } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import type { InstallDevice } from '@/hooks/use-install-prompt';
import { useTheme } from '@/hooks/use-theme';

const DEVICES: InstallDevice[] = ['ios', 'android', 'desktop'];

type Props = { visible: boolean; onDismiss: () => void; device: InstallDevice };

/** Manual install steps. Opens on the visitor's device, but the others are one tap away. */
export function InstallSheet({ visible, onDismiss, device }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [selected, setSelected] = useState(device);
  const steps = t(`pwa.steps.${selected}`, { returnObjects: true });

  return (
    <Sheet visible={visible} onDismiss={onDismiss} title={t('pwa.howTo')}>
      <SegmentedButtons
        value={selected}
        onValueChange={(value) => setSelected(value as InstallDevice)}
        buttons={DEVICES.map((value) => ({ value, label: t(`pwa.devices.${value}`) }))}
      />
      <View style={styles.steps}>
        {steps.map((step, i) => (
          <View key={step} style={styles.step}>
            <Text variant="titleMedium" style={[styles.number, { color: colors.primaryText }]}>
              {i + 1}.
            </Text>
            <Text variant="bodyLarge" style={styles.text}>
              {step}
            </Text>
          </View>
        ))}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  steps: { gap: Spacing.md, paddingVertical: Spacing.lg },
  step: { flexDirection: 'row', gap: Spacing.sm },
  number: { minWidth: 24, fontWeight: '700' },
  text: { flex: 1 },
});
