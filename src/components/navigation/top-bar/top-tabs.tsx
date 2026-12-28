import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type LayoutRectangle } from 'react-native';
import { Text } from 'react-native-paper';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Motion, Radius, Spacing } from '@/constants/theme';

import { NavBadge } from '../nav-badge';
import { useHeaderPalette } from '../palette';

export type TopTab = { key: string; label: string; icon: ReactNode; badge?: string | number; onPress: () => void };

const INDICATOR_HEIGHT = 3;

/** Horizontal tabs; the active one is marked by an underline that springs between tabs. */
export function TopTabs({ tabs, activeIndex, compact }: { tabs: TopTab[]; activeIndex: number; compact?: boolean }) {
  const palette = useHeaderPalette();
  const [layouts, setLayouts] = useState<Record<number, LayoutRectangle>>({});
  const x = useSharedValue(0);
  const width = useSharedValue(0);
  const active = layouts[activeIndex];

  useEffect(() => {
    if (!active) return;
    // first measurement: jump; afterwards: spring from the previous tab
    const first = width.get() === 0;
    x.set(first ? active.x : withSpring(active.x, Motion.spring));
    width.set(first ? active.width : withSpring(active.width, Motion.spring));
  }, [active, x, width]);

  const indicatorStyle = useAnimatedStyle(() => ({ width: width.get(), transform: [{ translateX: x.get() }] }));

  return (
    <View style={styles.row} accessibilityRole="tablist">
      {tabs.map((tab, i) => (
        <TopTabItem
          key={tab.key}
          tab={tab}
          focused={i === activeIndex}
          compact={compact}
          onLayout={(layout) => setLayouts((prev) => ({ ...prev, [i]: layout }))}
        />
      ))}
      <Animated.View
        pointerEvents="none"
        style={[styles.indicator, { backgroundColor: palette.activeFg, opacity: active ? 1 : 0 }, indicatorStyle]}
      />
    </View>
  );
}

function TopTabItem({
  tab,
  focused,
  compact,
  onLayout,
}: {
  tab: TopTab;
  focused: boolean;
  compact?: boolean;
  onLayout: (layout: LayoutRectangle) => void;
}) {
  const palette = useHeaderPalette();
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      onPress={tab.onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onLayout={(e) => onLayout(e.nativeEvent.layout)}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={tab.label}
      style={styles.item}>
      <View style={[styles.pill, { backgroundColor: hovered && !focused ? palette.hoverBg : 'transparent' }]}>
        {tab.icon}
        <Text
          variant="labelLarge"
          numberOfLines={1}
          style={[
            { color: focused ? palette.activeFg : palette.muted },
            focused && styles.bold,
            compact && styles.small,
          ]}>
          {tab.label}
        </Text>
        {tab.badge != null ? <NavBadge value={tab.badge} palette={palette} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'stretch', alignSelf: 'stretch' },
  item: { justifyContent: 'center', paddingHorizontal: Spacing.xs },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    height: 40,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
  },
  bold: { fontWeight: '700' },
  small: { fontSize: 13 },
  indicator: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: INDICATOR_HEIGHT,
    borderTopLeftRadius: INDICATOR_HEIGHT,
    borderTopRightRadius: INDICATOR_HEIGHT,
  },
});
