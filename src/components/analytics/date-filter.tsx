import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet } from 'react-native';
import { Button, Chip, Text } from 'react-native-paper';

import { RangeCalendar, Sheet, type DayRange } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { DATE_PRESETS, type DateRange } from '@/data/analytics';
import { formatDate, toISODate } from '@/lib/format';

const rangeLabel = ({ from, to }: DayRange) =>
  to && to !== from ? `${formatDate(from)} – ${formatDate(to)}` : formatDate(from);

/** Quick ranges plus a calendar for any other range of days. */
export function DateFilter({ value, onChange }: { value: DateRange; onChange: (range: DateRange) => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DayRange>();
  const custom = typeof value === 'object' ? value : undefined;

  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip
          icon="calendar-range"
          mode={custom ? 'flat' : 'outlined'}
          onPress={() => {
            setDraft(custom);
            setOpen(true);
          }}>
          {custom ? rangeLabel(custom) : t('admin.dates.custom')}
        </Chip>
        {DATE_PRESETS.map((preset) => (
          <Chip
            key={preset}
            mode={value === preset ? 'flat' : 'outlined'}
            selected={value === preset}
            onPress={() => onChange(preset)}>
            {t(`admin.dates.${preset}`)}
          </Chip>
        ))}
      </ScrollView>
      <Sheet
        visible={open}
        onDismiss={() => setOpen(false)}
        title={t('admin.dates.custom')}
        footer={
          <Button
            mode="contained"
            disabled={!draft}
            onPress={() => {
              if (draft) onChange(draft);
              setOpen(false);
            }}>
            {t('calendar.apply')}
          </Button>
        }>
        <Text variant="bodyMedium" style={styles.summary} accessibilityLiveRegion="polite">
          {draft ? rangeLabel(draft) : t('calendar.hint')}
        </Text>
        <RangeCalendar value={draft} onChange={setDraft} max={toISODate(new Date())} />
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  chips: { gap: Spacing.sm, paddingVertical: 2 },
  summary: { textAlign: 'center' },
});
