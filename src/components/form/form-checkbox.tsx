import type { ReactNode } from 'react';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
import { Checkbox, Text } from 'react-native-paper';

import { FieldMessage } from './field-message';

type Props<T extends FieldValues> = { control: Control<T>; name: Path<T>; label: ReactNode };

/** Checkbox wired to react-hook-form; Zod error KEYS are translated here. */
export function FormCheckbox<T extends FieldValues>({ control, name, label }: Props<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange }, fieldState: { error } }) => (
        <View>
          <Pressable
            style={styles.row}
            onPress={() => onChange(!value)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: !!value }}>
            <Checkbox.Android status={value ? 'checked' : 'unchecked'} onPress={() => onChange(!value)} />
            <Text variant="bodyMedium" style={styles.label}>
              {label}
            </Text>
          </Pressable>
          <FieldMessage error={error} />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  label: { flex: 1 },
});
