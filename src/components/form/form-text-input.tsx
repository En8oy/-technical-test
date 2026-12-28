import { useState, type ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { TextInput } from 'react-native-paper';
import Animated from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

import { FieldMessage, useFieldShake } from './field-message';

type Props<T extends FieldValues> = Omit<ComponentProps<typeof TextInput>, 'value' | 'onChangeText' | 'error'> & {
  control: Control<T>;
  name: Path<T>;
  label: string;
  icon?: string; // MaterialCommunityIcons name, shown on the left
  password?: boolean; // adds show/hide toggle
  hint?: string;
};

/**
 * Paper TextInput wired to react-hook-form; Zod error KEYS are translated here.
 * Motion: the icon takes the primary color on focus and the field shakes when a submit fails on it.
 */
export function FormTextInput<T extends FieldValues>({
  control,
  name,
  label,
  icon,
  password,
  hint,
  ...rest
}: Props<T>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  const shakeStyle = useFieldShake(control, name);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
        <Animated.View style={shakeStyle}>
          <TextInput
            mode="outlined"
            label={label}
            value={value ?? ''}
            onChangeText={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              onBlur();
            }}
            error={!!error}
            secureTextEntry={password && hidden}
            autoCapitalize={password ? 'none' : rest.autoCapitalize}
            left={
              icon ? <TextInput.Icon icon={icon} color={focused && !error ? colors.primary : undefined} /> : undefined
            }
            right={
              password ? (
                <TextInput.Icon
                  icon={hidden ? 'eye-outline' : 'eye-off-outline'}
                  onPress={() => setHidden((h) => !h)}
                  accessibilityLabel={t(hidden ? 'common.showPassword' : 'common.hidePassword')}
                />
              ) : undefined
            }
            {...rest}
          />
          <FieldMessage error={error} hint={hint} />
        </Animated.View>
      )}
    />
  );
}
