import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { TextInput } from 'react-native-paper';
import Animated from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';
import { formatDecimal, parseNumber } from '@/lib/format';

import { FieldMessage, useFieldShake } from './field-message';

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  hint?: string;
  /** decimals shown when not editing (2 for money) */
  decimals?: number;
  /** text before the number, e.g. currencySymbol() for prices */
  prefix?: string;
  /** adds −/+ buttons that move the value by this amount (quantities) */
  step?: number;
  min?: number;
  max?: number;
  icon?: string;
};

/**
 * Numeric field: the form value is a `number` (or undefined when empty), never a string.
 * Raw text while editing, formatted with the current locale when blurred ("1,234.50").
 *   Price:    <FormNumberInput prefix={currencySymbol()} decimals={2} … />
 *   Quantity: <FormNumberInput step={1} min={0} … />
 */
export function FormNumberInput<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  decimals = 0,
  prefix,
  step,
  min,
  max,
  icon,
}: Props<T>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [text, setText] = useState('');
  const shakeStyle = useFieldShake(control, name);
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => {
        const shown = focused ? text : typeof value === 'number' ? formatDecimal(value, decimals) : '';
        const bump = (delta: number) => onChange(clamp((typeof value === 'number' ? value : 0) + delta));
        const left = step ? (
          <TextInput.Icon
            icon="minus"
            onPress={() => bump(-step)}
            disabled={typeof value === 'number' && min !== undefined && value <= min}
            accessibilityLabel={t('form.decrease')}
          />
        ) : prefix ? (
          <TextInput.Affix text={prefix} />
        ) : icon ? (
          <TextInput.Icon icon={icon} color={focused && !error ? colors.primary : undefined} />
        ) : undefined;

        return (
          <Animated.View style={shakeStyle}>
            <TextInput
              mode="outlined"
              label={label}
              value={shown}
              keyboardType={decimals ? 'decimal-pad' : 'number-pad'}
              inputMode={decimals ? 'decimal' : 'numeric'}
              error={!!error}
              style={step ? { textAlign: 'center' } : undefined}
              onFocus={() => {
                setText(typeof value === 'number' ? String(value) : '');
                setFocused(true);
              }}
              onChangeText={(next) => {
                setText(next);
                const n = parseNumber(next);
                onChange(n === undefined ? undefined : decimals ? n : Math.round(n));
              }}
              onBlur={() => {
                setFocused(false);
                if (typeof value === 'number' && clamp(value) !== value) onChange(clamp(value));
                onBlur();
              }}
              left={left}
              right={
                step ? (
                  <TextInput.Icon
                    icon="plus"
                    onPress={() => bump(step)}
                    disabled={typeof value === 'number' && max !== undefined && value >= max}
                    accessibilityLabel={t('form.increase')}
                  />
                ) : undefined
              }
            />
            <FieldMessage error={error} hint={hint} />
          </Animated.View>
        );
      }}
    />
  );
}
