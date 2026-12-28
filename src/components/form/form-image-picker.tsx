import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { Button, Icon, IconButton, Text } from 'react-native-paper';

import { FadeInView, PressableScale } from '@/components/motion';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/color';
import { pickImage } from '@/lib/image-picker';

import { FieldMessage } from './field-message';

type Props<T extends FieldValues> = { control: Control<T>; name: Path<T>; label: string; hint?: string };

/** Image from the library with preview, change and remove. Value: URI string ('' = none). */
export function FormImagePicker<T extends FieldValues>({ control, name, label, hint }: Props<T>) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange }, fieldState: { error } }) => {
        const choose = async () => {
          const uri = await pickImage();
          if (uri) onChange(uri);
        };
        return (
          <View>
            <Text variant="labelLarge" style={[styles.label, { color: colors.textSecondary }]}>
              {label}
            </Text>
            {value ? (
              <FadeInView key={value} offset={0}>
                <Image source={value} style={styles.box} contentFit="cover" transition={200} />
                <View style={styles.actions}>
                  <Button mode="contained-tonal" compact icon="image-edit-outline" onPress={choose}>
                    {t('form.changeImage')}
                  </Button>
                  <IconButton
                    icon="delete-outline"
                    mode="contained-tonal"
                    size={18}
                    onPress={() => onChange('')}
                    accessibilityLabel={t('form.removeImage')}
                  />
                </View>
              </FadeInView>
            ) : (
              <PressableScale
                onPress={choose}
                accessibilityRole="button"
                accessibilityLabel={t('form.pickImage')}
                hoverScale={1.01}
                style={[
                  styles.box,
                  styles.empty,
                  {
                    borderColor: error ? colors.danger : colors.border,
                    backgroundColor: withAlpha(colors.primary, 0.04),
                  },
                ]}>
                <View style={[styles.iconCircle, { backgroundColor: colors.primarySoft }]}>
                  <Icon source="image-plus" size={28} color={colors.primary} />
                </View>
                <Text variant="titleSmall" style={{ color: colors.primary }}>
                  {t('form.pickImage')}
                </Text>
                <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
                  {t('form.pickImageHint')}
                </Text>
              </PressableScale>
            )}
            <FieldMessage error={error} hint={hint} />
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  label: { marginBottom: Spacing.sm, marginLeft: 4 },
  box: { width: '100%', aspectRatio: 16 / 10, maxHeight: 260, borderRadius: Radius.lg },
  empty: { borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: Spacing.xs },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  actions: { position: 'absolute', right: Spacing.sm, bottom: Spacing.sm, flexDirection: 'row', alignItems: 'center' },
});
