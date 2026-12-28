import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';
import { SegmentedButtons, Text } from 'react-native-paper';

import { EventRow } from '@/components/analytics';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { EVENT_GROUPS, eventGroup, type EventGroup } from '@/data/analytics';
import { ContentWidth, useResponsive } from '@/hooks/use-responsive';
import { useShopperActivity } from '@/hooks/use-shopper-activity';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';

/** ADMIN EVENTS: what guests did, step by step, newest first. */
export default function AdminEventsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { gutter } = useResponsive();
  const { data, error, reload } = useShopperActivity();
  const [group, setGroup] = useState<EventGroup | 'all'>('all');

  if (error) return <ErrorState message={errorMessage(error)} onRetry={reload} />;
  if (!data) return <LoadingState />;

  const events = data.events.filter((e) => group === 'all' || eventGroup(e) === group).reverse();

  return (
    <FlatList
      data={events}
      keyExtractor={(event) => event.id}
      renderItem={({ item }) => <EventRow event={item} />}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { padding: gutter }]}
      ListHeaderComponent={
        <View style={styles.header}>
          <SegmentedButtons
            value={group}
            onValueChange={(value) => setGroup(value as typeof group)}
            buttons={(['all', ...EVENT_GROUPS] as const).map((value) => ({
              value,
              label: t(`admin.eventGroups.${value}`),
            }))}
          />
          <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
            {t('admin.localNote')}
          </Text>
        </View>
      }
      ListEmptyComponent={
        <EmptyState icon="timeline-clock-outline" title={t('admin.emptyTitle')} message={t('admin.emptyMessage')} />
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: ContentWidth.medium, alignSelf: 'center', gap: Spacing.sm, flexGrow: 1 },
  header: { gap: Spacing.md, paddingBottom: Spacing.xs },
});
