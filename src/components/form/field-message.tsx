import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormState, type Control, type FieldError, type FieldValues, type Path } from 'react-hook-form';
import { StyleSheet } from 'react-native';
import { HelperText } from 'react-native-paper';

import { FadeInView } from '@/components/motion';
import { Motion } from '@/constants/theme';
import type { TranslationKey } from '@/i18n';
import { useShake } from '@/hooks/use-shake';

/** Error (translated Zod key) or hint under a field, fading in when it changes. */
export function FieldMessage({ error, hint }: { error?: FieldError; hint?: string }) {
  const { t } = useTranslation();
  if (!error && !hint) return null;
  return (
    <FadeInView offset={-4} duration={Motion.fast} key={error ? `e:${error.message}` : 'hint'}>
      <HelperText type={error ? 'error' : 'info'} visible style={styles.helper}>
        {error?.message ? t(error.message as TranslationKey) : hint}
      </HelperText>
    </FadeInView>
  );
}

/** Shake style for a field: plays on every failed submit while `name` is invalid. */
export function useFieldShake<T extends FieldValues>(control: Control<T>, name: Path<T>) {
  const { style, shake } = useShake();
  const { submitCount, errors } = useFormState({ control, name });
  const hasError = !!errors[name];
  useEffect(() => {
    if (submitCount > 0 && hasError) shake();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to new submit attempts
  }, [submitCount]);
  return style;
}

const styles = StyleSheet.create({ helper: { paddingHorizontal: 4 } });
