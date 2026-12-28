import { useEffect } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';
import Animated from 'react-native-reanimated';

import { usePop } from '@/hooks/use-pop';

import type { NavPalette } from './palette';

/** Count bubble that "pops" whenever its value changes (e.g. an item added to the cart). */
export function NavBadge({
  value,
  palette,
  style,
}: {
  value: string | number;
  palette: NavPalette;
  style?: StyleProp<ViewStyle>;
}) {
  const { style: popStyle, pop } = usePop(1.4);
  useEffect(() => {
    pop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animate on value change only
  }, [value]);
  return (
    <Animated.View style={[styles.badge, { backgroundColor: palette.activeFg }, style, popStyle]}>
      <Text variant="labelSmall" style={{ color: palette.bg }}>
        {value}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
});
