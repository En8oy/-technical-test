import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { useTranslation } from 'react-i18next';

import { Motion, Radius, Spacing } from '@/constants/theme';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/color';

type Props = {
  visible: boolean;
  onDismiss: () => void;
  title?: string;
  children: ReactNode;
  /** pinned under the scrollable content (actions) */
  footer?: ReactNode;
  /** false when children scroll themselves (e.g. a FlatList) */
  scroll?: boolean;
};

/**
 * Bottom sheet on phones, centered dialog on tablet/desktop. Animated in and out
 * (slide up / scale + fade), closes on backdrop tap, Escape (web) or back button (Android).
 * Used by FormSelect, FormDateInput and any "pick something" flow.
 */
export function Sheet({ visible, onDismiss, title, children, footer, scroll = true }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  // Mount as soon as it's asked to show (adjusting state during render is fine: no extra paint).
  if (visible && !mounted) setMounted(true);

  const progress = useSharedValue(0);
  useEffect(() => {
    if (visible) progress.set(withTiming(1, { duration: Motion.normal }));
    else
      progress.set(
        withTiming(0, { duration: Motion.fast }, (finished) => {
          if (finished) scheduleOnRN(setMounted, false);
        }),
      );
  }, [visible, progress]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const panelStyle = useAnimatedStyle(() =>
    isWide
      ? { opacity: progress.get(), transform: [{ scale: 0.94 + progress.get() * 0.06 }] }
      : { transform: [{ translateY: (1 - progress.get()) * 500 }] },
  );

  if (!mounted) return null;

  const body = scroll ? (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.flexShrink]}>{children}</View>
  );

  return (
    <Modal transparent visible onRequestClose={onDismiss} statusBarTranslucent animationType="none">
      <View style={[styles.root, isWide ? styles.center : styles.bottom]}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: withAlpha('#000000', 0.45) }, backdropStyle]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} accessibilityLabel={t('common.close')} />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.panel,
            isWide ? styles.panelWide : [styles.panelSheet, { paddingBottom: insets.bottom }],
            { backgroundColor: colors.surface },
            panelStyle,
          ]}>
          {isWide ? null : <View style={[styles.handle, { backgroundColor: colors.border }]} />}
          {title ? (
            <View style={styles.header}>
              <Text variant="titleMedium" style={styles.title} accessibilityRole="header">
                {title}
              </Text>
              <IconButton icon="close" size={20} onPress={onDismiss} accessibilityLabel={t('common.close')} />
            </View>
          ) : null}
          {body}
          {footer ? <View style={[styles.footer, { borderTopColor: colors.border }]}>{footer}</View> : null}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center', padding: Spacing.xl },
  bottom: { justifyContent: 'flex-end' },
  panel: { overflow: 'hidden' },
  panelSheet: { maxHeight: '88%', borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl },
  panelWide: { width: '100%', maxWidth: 460, maxHeight: '85%', borderRadius: Radius.xl },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginTop: Spacing.sm },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: Spacing.xl,
    paddingRight: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  title: { flex: 1, fontWeight: '700' },
  content: { padding: Spacing.lg, paddingTop: Spacing.sm },
  flexShrink: { flexShrink: 1 },
  footer: { padding: Spacing.lg, borderTopWidth: StyleSheet.hairlineWidth },
});
