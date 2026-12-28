import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, TextInput } from 'react-native-paper';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Motion } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  label: string;
  /** text shown in the field ('' = empty, the label sits inside like a placeholder) */
  valueText: string;
  open: boolean;
  onPress: () => void;
  error?: boolean;
  /** left icon (MaterialCommunityIcons) */
  icon?: string;
  /** right icon; 'chevron-down' rotates while open */
  trailingIcon?: string;
};

/**
 * Read-only field that opens a picker (select, date…). Looks exactly like the text inputs
 * (Paper outlined), highlights its outline while open and rotates the chevron.
 */
export function PickerTrigger({ label, valueText, open, onPress, error, icon, trailingIcon = 'chevron-down' }: Props) {
  const { colors } = useTheme();
  const rotation = useSharedValue(0);
  useEffect(() => {
    rotation.set(withTiming(open ? 1 : 0, { duration: Motion.normal }));
  }, [open, rotation]);
  const chevronStyle = useAnimatedStyle(() =>
    trailingIcon === 'chevron-down' ? { transform: [{ rotate: `${rotation.get() * 180}deg` }] } : {},
  );
  const tint = error ? colors.danger : open ? colors.primary : colors.textSecondary;

  return (
    <Pressable
      onPress={onPress}
      // combobox (not button): renders a <div> on web, so Paper's icon <button>s inside stay valid HTML
      accessibilityRole="combobox"
      accessibilityLabel={label}
      accessibilityValue={{ text: valueText }}
      accessibilityState={{ expanded: open }}>
      {/* purely visual: hidden from screen readers, the Pressable carries label/value/state */}
      <View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants">
        <TextInput
          mode="outlined"
          label={label}
          value={valueText}
          editable={false}
          focusable={false}
          error={error}
          outlineColor={open && !error ? colors.primary : undefined}
          outlineStyle={open ? styles.outlineOpen : undefined}
          left={icon ? <TextInput.Icon icon={icon} color={open && !error ? colors.primary : undefined} /> : undefined}
          right={<TextInput.Icon icon="blank" />}
        />
        <Animated.View style={[styles.trailing, chevronStyle]}>
          <Icon source={trailingIcon} size={24} color={tint} />
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outlineOpen: { borderWidth: 2 },
  // Paper's outlined input: 56px tall, label notch offsets the box by 6px
  trailing: { position: 'absolute', right: 14, top: 6, bottom: 0, justifyContent: 'center' },
});
