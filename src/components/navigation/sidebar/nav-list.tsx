import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { FadeInView } from '@/components/motion';

import { Motion, Radius, Spacing } from '@/constants/theme';

import { NavBadge } from '../nav-badge';
import { useSidebarPalette } from '../palette';

export type NavEntry = { key: string; label: string; icon: ReactNode; badge?: string | number; onPress: () => void };

const ITEM_HEIGHT = 44;
const GAP = Spacing.xs;

type Props = {
  items: NavEntry[];
  /** index of the active item; -1 = none (no indicator) */
  activeIndex?: number;
  collapsed?: boolean;
};

/** Vertical nav list. The active-item highlight is one pill that springs between items. */
export function NavList({ items, activeIndex = -1, collapsed }: Props) {
  const palette = useSidebarPalette();
  const top = useSharedValue(Math.max(activeIndex, 0) * (ITEM_HEIGHT + GAP));
  const pillStyle = useAnimatedStyle(() => ({ transform: [{ translateY: top.get() }] }));

  useEffect(() => {
    if (activeIndex >= 0) top.set(withSpring(activeIndex * (ITEM_HEIGHT + GAP), Motion.spring));
  }, [activeIndex, top]);

  return (
    <View style={styles.list}>
      {activeIndex >= 0 ? (
        <Animated.View pointerEvents="none" style={[styles.pill, { backgroundColor: palette.activeBg }, pillStyle]} />
      ) : null}
      {items.map((item, i) => (
        <NavItem key={item.key} item={item} focused={i === activeIndex} collapsed={collapsed} />
      ))}
    </View>
  );
}

function NavItem({ item, focused, collapsed }: { item: NavEntry; focused: boolean; collapsed?: boolean }) {
  const palette = useSidebarPalette();
  const [hovered, setHovered] = useState(false);

  return (
    <Pressable
      onPress={item.onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={item.label}
      style={[
        styles.item,
        collapsed && styles.itemCollapsed,
        { backgroundColor: hovered && !focused ? palette.hoverBg : 'transparent' },
      ]}>
      {item.icon}
      {collapsed ? null : (
        <FadeInView offset={0} delay={80} style={styles.flex}>
          <Text
            variant="labelLarge"
            style={[{ color: focused ? palette.activeFg : palette.fg }, focused && styles.bold]}
            numberOfLines={1}>
            {item.label}
          </Text>
        </FadeInView>
      )}
      {item.badge != null ? (
        <NavBadge value={item.badge} palette={palette} style={collapsed && styles.badgeCollapsed} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { gap: GAP },
  pill: { position: 'absolute', left: 0, right: 0, top: 0, height: ITEM_HEIGHT, borderRadius: Radius.md },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    height: ITEM_HEIGHT,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
  },
  itemCollapsed: { justifyContent: 'center', paddingHorizontal: 0 },
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  badgeCollapsed: { position: 'absolute', top: 2, right: 12, minWidth: 18, height: 18 },
});
