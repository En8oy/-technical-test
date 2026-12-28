import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text } from 'react-native-paper';

import { PressableScale } from '@/components/motion';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  subtitle?: string;
  image?: string;
  tag?: string;
  /** right side of the footer row (price, rating, status…) */
  meta?: ReactNode;
  /** floating action over the image (e.g. an IconButton) */
  action?: ReactNode;
  onPress?: () => void;
};

/** Generic image card for grids/lists. Pairs with SkeletonCard (same shape). */
export function MediaCard({ title, subtitle, image, tag, meta, action, onPress }: Props) {
  const { colors } = useTheme();
  const card = (
    <Card mode="elevated">
      {image ? <Card.Cover source={{ uri: image }} style={styles.cover} /> : null}
      <Card.Content style={styles.content}>
        {tag ? (
          // Plain badge: Paper's Chip renders a <button> on web, invalid inside a pressable card.
          <View style={[styles.tag, { backgroundColor: colors.primarySoft }]}>
            <Text variant="labelSmall" style={{ color: colors.primary }}>
              {tag}
            </Text>
          </View>
        ) : null}
        <Text variant="titleMedium" numberOfLines={1} style={styles.bold}>
          {title}
        </Text>
        {subtitle || meta ? (
          <View style={styles.row}>
            {subtitle ? (
              <Text variant="bodyMedium" numberOfLines={1} style={[styles.flex, { color: colors.textSecondary }]}>
                {subtitle}
              </Text>
            ) : null}
            {meta}
          </View>
        ) : null}
      </Card.Content>
    </Card>
  );
  // The action is a sibling (not a child) of the pressable: nested buttons are invalid HTML.
  const overlay = action && image ? <View style={styles.action}>{action}</View> : null;
  if (!onPress && !overlay) return card;
  return (
    <View>
      {onPress ? (
        <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={title}>
          {card}
        </PressableScale>
      ) : (
        card
      )}
      {overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  action: { position: 'absolute', top: Spacing.xs, right: Spacing.xs },
  content: { paddingTop: Spacing.md, gap: Spacing.xs },
  tag: { alignSelf: 'flex-start', paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: Radius.sm },
  bold: { fontWeight: '700' },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
});
