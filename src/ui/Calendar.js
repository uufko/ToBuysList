import React, {useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {
  dayLabel,
  monthLabel,
  monthWeeks,
  shiftMonth,
  WEEKDAYS,
} from '../logic/dates';
import {IconButton, Txt} from './kit';
import {BOLD, MEDIUM, useTheme} from './theme';

// Küçük ay takvimi; internet ya da sistem penceresi gerektirmez.
const Calendar = ({value, today, onChange}) => {
  const theme = useTheme();
  const [month, setMonth] = useState((value ?? today).slice(0, 7));
  return (
    <View>
      <View style={styles.head}>
        <IconButton
          name="prev"
          label="Önceki ay"
          weight={2}
          onPress={() => setMonth(shiftMonth(month, -1))}
        />
        <Txt kind="label" accessibilityLiveRegion="polite" style={styles.month}>
          {monthLabel(month)}
        </Txt>
        <IconButton
          name="next"
          label="Sonraki ay"
          weight={2}
          onPress={() => setMonth(shiftMonth(month, 1))}
        />
      </View>
      <View importantForAccessibility="no-hide-descendants" style={styles.week}>
        {WEEKDAYS.map(day => (
          <Txt key={day} color={theme.muted} style={[styles.cell, styles.name]}>
            {day}
          </Txt>
        ))}
      </View>
      {monthWeeks(month).map((week, row) => (
        <View key={row} style={styles.week}>
          {week.map((day, i) => {
            const selected = day !== null && day === value;
            return day ? (
              <Pressable
                key={day}
                accessibilityRole="button"
                accessibilityState={{selected}}
                accessibilityLabel={`${dayLabel(day)}${
                  day === today ? ', bugün' : ''
                }`}
                onPress={() => onChange(day)}
                style={styles.cell}>
                <View
                  style={[
                    styles.day,
                    {backgroundColor: selected ? theme.primary : theme.bg},
                  ]}>
                  <Txt
                    maxFontSizeMultiplier={1.3}
                    color={selected ? theme.onPrimary : theme.ink}
                    style={[styles.number, day === today && styles.today]}>
                    {Number(day.slice(8))}
                  </Txt>
                </View>
              </Pressable>
            ) : (
              <View key={i} style={styles.cell} />
            );
          })}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  head: {flexDirection: 'row', alignItems: 'center', marginHorizontal: -12},
  month: {flex: 1, textAlign: 'center'},
  week: {flexDirection: 'row', marginHorizontal: -8},
  cell: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    minHeight: 28,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
  },
  day: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {fontFamily: MEDIUM, lineHeight: 24},
  today: {fontFamily: BOLD, textDecorationLine: 'underline'},
});

export default Calendar;
