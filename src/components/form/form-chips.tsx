import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { Chip, Text } from 'react-native-paper';
import Animated from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { FieldMessage, useFieldShake } from './field-message';

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  options: { value: string; label: string; icon?: string }[];
  hint?: string;
};

/** Multiple choice as toggle chips. Value: string[] (limits such as "max 2" live in the Zod schema). */
export function FormChips<T extends FieldValues>({ control, name, label, options, hint }: Props<T>) {
  const { colors } = useTheme();
  const shakeStyle = useFieldShake(control, name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange }, fieldState: { error } }) => {
        const selected: string[] = value ?? [];
        const toggle = (v: string) =>
          onChange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
        return (
          <Animated.View style={shakeStyle}>
            <Text variant="labelLarge" style={[styles.label, { color: error ? colors.danger : colors.textSecondary }]}>
              {label}
            </Text>
            <View style={styles.chips}>
              {options.map((o) => (
                <Chip
                  key={o.value}
                  icon={o.icon}
                  mode={selected.includes(o.value) ? 'flat' : 'outlined'}
                  selected={selected.includes(o.value)}
                  showSelectedCheck
                  onPress={() => toggle(o.value)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selected.includes(o.value) }}>
                  {o.label}
                </Chip>
              ))}
            </View>
            <FieldMessage error={error} hint={hint} />
          </Animated.View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  label: { marginBottom: Spacing.sm, marginLeft: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
});
