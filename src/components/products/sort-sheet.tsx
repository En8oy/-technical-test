import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { List } from 'react-native-paper';

import { Sheet } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type SortOption = { value: string; label: string };

type Props = {
  visible: boolean;
  onDismiss: () => void;
  value: string;
  options: SortOption[];
  onChange: (value: string) => void;
};

export function SortSheet({ visible, onDismiss, value, options, onChange }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <Sheet visible={visible} onDismiss={onDismiss} title={t('catalog.sortTitle')}>
      <View accessibilityRole="radiogroup">
        {options.map(({ value: sort, label }) => {
          const checked = sort === value;
          return (
            <List.Item
              key={sort}
              title={label}
              titleStyle={checked && { color: colors.primary, fontWeight: '700' }}
              style={[styles.option, checked && { backgroundColor: colors.primarySoft }]}
              right={(props) => (checked ? <List.Icon {...props} icon="check" color={colors.primary} /> : null)}
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              onPress={() => {
                onChange(sort);
                onDismiss();
              }}
            />
          );
        })}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({ option: { borderRadius: Radius.md } });
