import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Searchbar, Text } from 'react-native-paper';
import Animated from 'react-native-reanimated';

import { FadeInView } from '@/components/motion';
import { Sheet } from '@/components/ui/sheet';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { normalize } from '@/lib/format';

import { FieldMessage, useFieldShake } from './field-message';
import { PickerTrigger } from './picker-trigger';

export type SelectOption = { value: string; label: string; icon?: string; description?: string };

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  options: SelectOption[];
  icon?: string;
  hint?: string;
  /** search box inside the picker; default: on when there are more than 8 options */
  searchable?: boolean;
};

/**
 * Single choice from a list. Opens an animated bottom sheet (phones) / dialog (wide);
 * the field value is the option's `value` (string).
 */
export function FormSelect<T extends FieldValues>({ control, name, label, options, icon, hint, searchable }: Props<T>) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const shakeStyle = useFieldShake(control, name);
  const showSearch = searchable ?? options.length > 8;
  const visible = query ? options.filter((o) => normalize(o.label).includes(normalize(query))) : options;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => {
        const close = () => {
          setOpen(false);
          setQuery('');
          onBlur();
        };
        return (
          <Animated.View style={shakeStyle}>
            <PickerTrigger
              label={label}
              icon={icon}
              valueText={options.find((o) => o.value === value)?.label ?? ''}
              open={open}
              error={!!error}
              onPress={() => setOpen(true)}
            />
            <FieldMessage error={error} hint={hint} />
            <Sheet visible={open} onDismiss={close} title={label}>
              {showSearch ? (
                <Searchbar
                  placeholder={t('form.searchOptions')}
                  value={query}
                  onChangeText={setQuery}
                  style={styles.search}
                  autoFocus
                />
              ) : null}
              <View accessibilityRole="radiogroup" style={styles.list}>
                {visible.map((option, i) => (
                  <FadeInView key={option.value} index={i} offset={6}>
                    <OptionRow
                      option={option}
                      selected={option.value === value}
                      onPress={() => {
                        onChange(option.value);
                        close();
                      }}
                    />
                  </FadeInView>
                ))}
                {!visible.length ? (
                  <Text variant="bodyMedium" style={styles.empty}>
                    {t('form.noOptions')}
                  </Text>
                ) : null}
              </View>
            </Sheet>
          </Animated.View>
        );
      }}
    />
  );
}

function OptionRow({ option, selected, onPress }: { option: SelectOption; selected: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        styles.option,
        { backgroundColor: selected ? colors.primarySoft : pressed || hovered ? colors.surfaceAlt : 'transparent' },
      ]}>
      {option.icon ? (
        <Icon source={option.icon} size={22} color={selected ? colors.primary : colors.textSecondary} />
      ) : null}
      <View style={styles.flex}>
        <Text variant="bodyLarge" style={[selected && { color: colors.primary, fontWeight: '700' }]}>
          {option.label}
        </Text>
        {option.description ? (
          <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
            {option.description}
          </Text>
        ) : null}
      </View>
      {selected ? <Icon source="check" size={22} color={colors.primary} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  search: { marginBottom: Spacing.sm },
  list: { gap: 2 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: 48,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
  },
  flex: { flex: 1 },
  empty: { textAlign: 'center', padding: Spacing.lg, opacity: 0.7 },
});
