import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useEffect } from 'react';
import { Text } from 'react-native-paper';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { PressableScale } from '@/components/motion';
import { Motion, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { FieldMessage, useFieldShake } from './field-message';

export type RadioOption = { value: string; label: string; description?: string };

type Props<T extends FieldValues> = { control: Control<T>; name: Path<T>; label: string; options: RadioOption[] };

/** Single choice shown as selectable cards (best for 2–4 options; use FormSelect for more). */
export function FormRadioGroup<T extends FieldValues>({ control, name, label, options }: Props<T>) {
  const { colors } = useTheme();
  const shakeStyle = useFieldShake(control, name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange }, fieldState: { error } }) => (
        <Animated.View style={shakeStyle}>
          <Text variant="labelLarge" style={[styles.label, { color: error ? colors.danger : colors.textSecondary }]}>
            {label}
          </Text>
          <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel={label}>
            {options.map((option) => {
              const selected = option.value === value;
              return (
                <PressableScale
                  key={option.value}
                  onPress={() => onChange(option.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={option.label}
                  hoverScale={1.02}
                  style={[
                    styles.option,
                    {
                      borderColor: selected ? colors.primary : error ? colors.danger : colors.border,
                      backgroundColor: selected ? colors.primarySoft : colors.surface,
                    },
                  ]}>
                  <RadioDot selected={selected} />
                  <View style={styles.flex}>
                    <Text variant="bodyMedium" style={selected && { fontWeight: '700', color: colors.primary }}>
                      {option.label}
                    </Text>
                    {option.description ? (
                      <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
                        {option.description}
                      </Text>
                    ) : null}
                  </View>
                </PressableScale>
              );
            })}
          </View>
          <FieldMessage error={error} />
        </Animated.View>
      )}
    />
  );
}

/**
 * Visual-only radio circle (the whole card is the control). Paper's RadioButton renders a
 * <button> on web, which is invalid inside the card's pressable.
 */
function RadioDot({ selected }: { selected: boolean }) {
  const { colors } = useTheme();
  const scale = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    scale.set(withSpring(selected ? 1 : 0, Motion.spring));
  }, [selected, scale]);
  const dotStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return (
    <View style={[styles.ring, { borderColor: selected ? colors.primary : colors.textSecondary }]}>
      <Animated.View style={[styles.dot, { backgroundColor: colors.primary }, dotStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  label: { marginBottom: Spacing.sm, marginLeft: 4 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  option: {
    flexGrow: 1,
    flexBasis: 140,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: 48,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1.5,
    borderRadius: Radius.md,
  },
  flex: { flex: 1 },
  ring: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
