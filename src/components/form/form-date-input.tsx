import { useState } from 'react';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import Animated from 'react-native-reanimated';

import { Sheet } from '@/components/ui/sheet';
import { formatDate } from '@/lib/format';

import { Calendar } from './calendar';
import { FieldMessage, useFieldShake } from './field-message';
import { PickerTrigger } from './picker-trigger';

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  hint?: string;
  /** 'YYYY-MM-DD' bounds */
  min?: string;
  max?: string;
};

/** Date field: value is a 'YYYY-MM-DD' string; picks from a calendar in a sheet/dialog. */
export function FormDateInput<T extends FieldValues>({ control, name, label, hint, min, max }: Props<T>) {
  const [open, setOpen] = useState(false);
  const shakeStyle = useFieldShake(control, name);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => {
        const close = () => {
          setOpen(false);
          onBlur();
        };
        return (
          <Animated.View style={shakeStyle}>
            <PickerTrigger
              label={label}
              icon="calendar-outline"
              trailingIcon="calendar-month"
              valueText={value ? formatDate(value) : ''}
              open={open}
              error={!!error}
              onPress={() => setOpen(true)}
            />
            <FieldMessage error={error} hint={hint} />
            <Sheet visible={open} onDismiss={close} title={label}>
              <Calendar
                value={value || undefined}
                min={min}
                max={max}
                onChange={(d) => {
                  onChange(d);
                  close();
                }}
              />
            </Sheet>
          </Animated.View>
        );
      }}
    />
  );
}
