import { useTranslation } from 'react-i18next';
import { IconButton } from 'react-native-paper';
import Animated from 'react-native-reanimated';

import { useAppStore } from '@/data/store';
import { usePop } from '@/hooks/use-pop';
import { useTheme } from '@/hooks/use-theme';

/** Heart toggle bound to the store's favorites, with a "pop" when tapped. */
export function FavoriteButton({ id, mode }: { id: string; mode?: 'contained' }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { favorites, toggleFavorite } = useAppStore();
  const { style, pop } = usePop(1.35);
  const active = favorites.includes(id);

  return (
    <Animated.View style={style}>
      <IconButton
        icon={active ? 'heart' : 'heart-outline'}
        iconColor={active ? colors.danger : mode ? colors.text : colors.textSecondary}
        mode={mode}
        containerColor={mode ? colors.surface : undefined}
        size={20}
        accessibilityLabel={t(active ? 'details.unfavorite' : 'details.favorite')}
        accessibilityState={{ selected: active }}
        onPress={() => {
          pop();
          toggleFavorite(id);
        }}
      />
    </Animated.View>
  );
}
