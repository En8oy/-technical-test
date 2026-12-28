import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, IconButton, Text } from 'react-native-paper';

import { FadeInView } from '@/components/motion';
import { Motion, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { currentLocale } from '@/i18n';
import { toDate, toISODate } from '@/lib/format';

type Props = {
  /** selected date, 'YYYY-MM-DD' */
  value?: string;
  onChange: (date: string) => void;
  /** 'YYYY-MM-DD' bounds (inclusive) */
  min?: string;
  max?: string;
};

const CELL = 40;

/** Month calendar (no dependencies, all platforms). Week starts on Sunday for en-US, Monday otherwise. */
export function Calendar({ value, onChange, min, max }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const locale = currentLocale();
  const today = toISODate(new Date());
  const initial = value ? toDate(value) : new Date();
  const [month, setMonth] = useState(() => new Date(initial.getFullYear(), initial.getMonth(), 1));

  const weekStart = locale === 'en-US' ? 0 : 1;
  const offset = (month.getDay() - weekStart + 7) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => toISODate(new Date(month.getFullYear(), month.getMonth(), i + 1))),
  ];
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(new Date(2024, 0, 7 + weekStart + i)),
  );
  const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(month);
  const shift = (delta: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1));
  const disabled = (d: string) => (!!min && d < min) || (!!max && d > max);

  return (
    <View>
      <View style={styles.header}>
        <IconButton icon="chevron-left" onPress={() => shift(-1)} accessibilityLabel={t('form.previousMonth')} />
        <Text variant="titleMedium" style={styles.title} accessibilityLiveRegion="polite">
          {title.charAt(0).toUpperCase() + title.slice(1)}
        </Text>
        <IconButton icon="chevron-right" onPress={() => shift(1)} accessibilityLabel={t('form.nextMonth')} />
      </View>
      <View style={styles.grid}>
        {weekdays.map((d, i) => (
          <Text key={i} variant="labelSmall" style={[styles.cell, styles.weekday, { color: colors.textMuted }]}>
            {d.toUpperCase()}
          </Text>
        ))}
      </View>
      {/* key = month: the grid fades in on every month change */}
      <FadeInView key={month.toISOString()} offset={0} duration={Motion.fast} style={styles.grid}>
        {cells.map((d, i) => {
          if (!d) return <View key={`e${i}`} style={styles.cell} />;
          const selected = d === value;
          const isToday = d === today;
          const off = disabled(d);
          return (
            <Pressable
              key={d}
              disabled={off}
              onPress={() => onChange(d)}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled: off }}
              accessibilityLabel={toDate(d).toLocaleDateString(locale, { dateStyle: 'full' })}
              style={styles.cell}>
              {({ hovered }: { hovered?: boolean }) => (
                <View
                  style={[
                    styles.day,
                    selected && { backgroundColor: colors.primary },
                    !selected && hovered && { backgroundColor: colors.surfaceAlt },
                    isToday && !selected && { borderColor: colors.primary, borderWidth: 1 },
                  ]}>
                  <Text
                    variant="bodyMedium"
                    style={{
                      color: selected ? colors.primaryText : off ? colors.textMuted : colors.text,
                      fontWeight: selected || isToday ? '700' : '400',
                    }}>
                    {Number(d.slice(8))}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </FadeInView>
      <Button
        compact
        style={styles.today}
        disabled={disabled(today)}
        onPress={() => {
          setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
          onChange(today);
        }}>
        {t('form.today')}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1, textAlign: 'center', fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', width: CELL * 7, alignSelf: 'center' },
  cell: { width: CELL, height: CELL, alignItems: 'center', justifyContent: 'center' },
  weekday: { textAlign: 'center', lineHeight: CELL },
  day: {
    width: CELL - 4,
    height: CELL - 4,
    borderRadius: (CELL - 4) / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  today: { alignSelf: 'center', marginTop: Spacing.sm },
});
