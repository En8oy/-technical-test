import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';

import { FadeInView } from '@/components/motion';
import { Motion } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { currentLocale } from '@/i18n';
import { toDate, toISODate } from '@/lib/format';

/** Inclusive 'YYYY-MM-DD' days. Without `to`, the range is a single day. */
export type DayRange = { from: string; to?: string };

type Props = { value?: DayRange; onChange: (range: DayRange) => void; max?: string };

const CELL = 44;

/** First tap starts the range and the second one ends it. An earlier day, or a third tap, starts again. */
export const pickDay = (range: DayRange | undefined, day: string): DayRange =>
  !range || range.to || day < range.from ? { from: day } : { from: range.from, to: day };

/** Month calendar to pick a range of days. Week starts on Sunday for en-US, Monday otherwise. */
export function RangeCalendar({ value, onChange, max }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const locale = currentLocale();
  const [month, setMonth] = useState(() => {
    const initial = value ? toDate(value.from) : new Date();
    return new Date(initial.getFullYear(), initial.getMonth(), 1);
  });

  const weekStart = locale === 'en-US' ? 0 : 1;
  const offset = (month.getDay() - weekStart + 7) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) =>
    toISODate(new Date(month.getFullYear(), month.getMonth(), i + 1)),
  );
  const weekdays = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(2024, 0, 7 + weekStart + i);
    return { key: date.getDay(), label: new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(date) };
  });
  const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(month);
  const shift = (delta: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1));
  const last = value?.to ?? value?.from;

  return (
    <View>
      <View style={styles.header}>
        <IconButton icon="chevron-left" onPress={() => shift(-1)} accessibilityLabel={t('calendar.previousMonth')} />
        <Text variant="titleMedium" style={styles.title} accessibilityLiveRegion="polite">
          {title.charAt(0).toUpperCase() + title.slice(1)}
        </Text>
        <IconButton icon="chevron-right" onPress={() => shift(1)} accessibilityLabel={t('calendar.nextMonth')} />
      </View>
      <View style={styles.grid}>
        {weekdays.map(({ key, label }) => (
          <Text key={key} variant="labelSmall" style={[styles.weekday, { color: colors.textSecondary }]}>
            {label.toUpperCase()}
          </Text>
        ))}
      </View>
      {/* key = month: the grid fades in on every month change */}
      <FadeInView key={title} offset={0} duration={Motion.fast} style={styles.grid}>
        <View style={{ width: offset * CELL }} />
        {days.map((day) => {
          const edge = day === value?.from || day === last;
          const inside = !!value && !!last && day > value.from && day < last;
          const disabled = !!max && day > max;
          const background = edge ? colors.primary : inside ? colors.primarySoft : 'transparent';
          const color = edge ? colors.primaryText : disabled ? colors.textMuted : colors.text;
          return (
            <Pressable
              key={day}
              disabled={disabled}
              onPress={() => onChange(pickDay(value, day))}
              accessibilityRole="button"
              accessibilityState={{ selected: edge || inside, disabled }}
              accessibilityLabel={toDate(day).toLocaleDateString(locale, { dateStyle: 'full' })}
              style={styles.cell}>
              <View style={[styles.day, { backgroundColor: background }]}>
                <Text variant="bodyMedium" style={[{ color }, edge && styles.bold]}>
                  {Number(day.slice(8))}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </FadeInView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1, textAlign: 'center', fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', width: CELL * 7, alignSelf: 'center' },
  weekday: { width: CELL, textAlign: 'center', lineHeight: CELL },
  cell: { width: CELL, height: CELL, alignItems: 'center', justifyContent: 'center' },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  bold: { fontWeight: '700' },
});
