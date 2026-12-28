import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
import { Switch, Text } from 'react-native-paper';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { FieldMessage } from './field-message';

type Props<T extends FieldValues> = { control: Control<T>; name: Path<T>; label: string; description?: string };

/** On/off setting as a full-width row (the whole row toggles). Value: boolean. */
export function FormSwitch<T extends FieldValues>({ control, name, label, description }: Props<T>) {
  const { colors } = useTheme();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange }, fieldState: { error } }) => (
        <View>
          <Pressable
            onPress={() => onChange(!value)}
            accessibilityRole="switch"
            accessibilityState={{ checked: !!value }}
            accessibilityLabel={label}
            style={({ hovered }: { hovered?: boolean }) => [
              styles.row,
              { borderColor: colors.border, backgroundColor: hovered ? colors.surfaceAlt : 'transparent' },
            ]}>
            <View style={styles.flex}>
              <Text variant="bodyLarge">{label}</Text>
              {description ? (
                <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
                  {description}
                </Text>
              ) : null}
            </View>
            <Switch value={!!value} onValueChange={onChange} />
          </Pressable>
          <FieldMessage error={error} />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: 56,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radius.sm,
  },
  flex: { flex: 1 },
});
