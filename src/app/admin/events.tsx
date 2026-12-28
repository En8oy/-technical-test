import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, SectionList, StyleSheet, View } from 'react-native';
import { Chip, Searchbar, SegmentedButtons, Text } from 'react-native-paper';

import { EventRow } from '@/components/analytics';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import {
  DATE_RANGES,
  groupByDay,
  inDateRange,
  type DateRange,
  EVENT_GROUPS,
  eventGroup,
  eventProducts,
  type EventGroup,
} from '@/data/analytics';
import { searchable } from '@/data/product';
import { ContentWidth, useResponsive } from '@/hooks/use-responsive';
import { useShopperActivity } from '@/hooks/use-shopper-activity';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';

/** ADMIN EVENTS: what guests did, step by step, newest first. */
export default function AdminEventsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { gutter } = useResponsive();
  const { data, error, reload } = useShopperActivity();
  const [group, setGroup] = useState<EventGroup | 'all'>('all');
  const [range, setRange] = useState<DateRange>('all');
  const [search, setSearch] = useState('');

  if (error) return <ErrorState message={errorMessage(error)} onRetry={reload} />;
  if (!data) return <LoadingState />;

  const terms = searchable(search).split(/\s+/).filter(Boolean);
  const events = data.events
    .filter((e) => inDateRange(e.at, range, data.now))
    .filter((e) => group === 'all' || eventGroup(e) === group)
    .filter(
      (e) =>
        eventProducts(e).some((p) => terms.every((term) => searchable(p.productName).includes(term))) || !terms.length,
    )
    .reverse();

  return (
    <SectionList
      sections={groupByDay(events)}
      renderSectionHeader={({ section }) => (
        <Text
          variant="titleSmall"
          style={[styles.day, { backgroundColor: colors.background }]}
          accessibilityRole="header">
          {`${formatDate(section.day)} · ${t('admin.eventCount', { count: section.data.length })}`}
        </Text>
      )}
      stickySectionHeadersEnabled
      keyExtractor={(event) => event.id}
      renderItem={({ item }) => <EventRow event={item} />}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { padding: gutter }]}
      ListHeaderComponent={
        <View style={styles.header}>
          <Searchbar value={search} onChangeText={setSearch} placeholder={t('admin.searchEvents')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dates}>
            {DATE_RANGES.map((value) => (
              <Chip
                key={value}
                mode={range === value ? 'flat' : 'outlined'}
                selected={range === value}
                onPress={() => setRange(value)}>
                {t(`admin.dates.${value}`)}
              </Chip>
            ))}
          </ScrollView>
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
        <EmptyState
          icon="timeline-clock-outline"
          title={t(data.events.length ? 'common.noResults' : 'admin.emptyTitle')}
          message={data.events.length ? undefined : t('admin.emptyMessage')}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: ContentWidth.medium, alignSelf: 'center', gap: Spacing.sm, flexGrow: 1 },
  day: { fontWeight: '700', paddingVertical: Spacing.sm },
  dates: { gap: Spacing.sm, paddingVertical: 2 },
  header: { gap: Spacing.md, paddingBottom: Spacing.xs },
});
