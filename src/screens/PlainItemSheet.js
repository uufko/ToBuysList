import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {addDays, formatDue, weekend} from '../logic/dates';
import {hasDue, hasSections} from '../logic/kinds';
import {tidy} from '../logic/text';
import Calendar from '../ui/Calendar';
import {Button, Chip, Field, Link, Sheet, Txt} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {page} from './page';

// Alışveriş dışındaki türlerin maddesi: ad, not ve türe göre tarih, bölüm.
const PlainItemSheet = ({item, list, today, onSave, onDelete, onClose}) => {
  const theme = useTheme();
  const [name, setName] = useState(item.name);
  const [note, setNote] = useState(item.note);
  const [due, setDue] = useState(item.due);
  const [calendar, setCalendar] = useState(false);
  const known = list.sections.some(x => x.id === item.sectionId);
  const [sectionId, setSectionId] = useState(known ? item.sectionId : null);
  const problem = tidy(name) ? null : 'Madde adını yaz.';
  const quick = [
    ['Bugün', today],
    ['Yarın', addDays(today, 1)],
    ['Hafta sonu', weekend(today)],
  ];
  const other = due && !quick.some(([, day]) => day === due);

  return (
    <Sheet
      title="Maddeyi düzenle"
      onClose={onClose}
      footer={
        <>
          <Button quiet label="Sil" onPress={onDelete} />
          <Button
            label="Kaydet"
            dimmed={!!problem}
            onPress={() =>
              !problem &&
              onSave({
                ...item,
                name: tidy(name),
                note: tidy(note),
                due,
                // Değiştirilmediyse silinmiş bölümün bağı korunur.
                sectionId:
                  sectionId === null && !known ? item.sectionId : sectionId,
              })
            }
            style={page.fill}
          />
        </>
      }>
      <Field
        value={name}
        onChangeText={setName}
        accessibilityLabel="Madde adı"
        placeholder="Madde adı"
        maxLength={200}
      />
      {problem && (
        <Txt kind="label" color={theme.error} accessibilityLiveRegion="polite">
          {problem}
        </Txt>
      )}
      <Field
        multiline
        value={note}
        onChangeText={setNote}
        accessibilityLabel="Not"
        placeholder="Not"
        maxLength={300}
      />
      {hasDue(list.kind) && (
        <>
          <View style={styles.head}>
            <Txt kind="label" color={theme.muted} style={page.fill}>
              Tarih
            </Txt>
            {due && (
              <Link
                label="Tarihi kaldır"
                style={styles.clear}
                onPress={() => setDue(null)}
              />
            )}
          </View>
          <View style={page.wrap}>
            {quick.map(([label, day]) => (
              <Chip
                key={label}
                label={label}
                selected={due === day && !calendar}
                onPress={() => {
                  setDue(day);
                  setCalendar(false);
                }}
              />
            ))}
            <Chip
              label={other ? formatDue(due, today) : 'Takvim'}
              selected={!!other || calendar}
              onPress={() => setCalendar(!calendar)}
            />
          </View>
          {calendar && <Calendar value={due} today={today} onChange={setDue} />}
        </>
      )}
      {hasSections(list.kind) && list.sections.length > 0 && (
        <>
          <Txt kind="label" color={theme.muted} style={styles.gap}>
            Bölüm
          </Txt>
          <View style={page.wrap}>
            {[{id: null, name: 'Bölümsüz'}, ...list.sections].map(section => (
              <Chip
                key={section.id ?? 'yok'}
                label={section.name}
                selected={section.id === sectionId}
                onPress={() => setSectionId(section.id)}
              />
            ))}
          </View>
        </>
      )}
    </Sheet>
  );
};

const styles = StyleSheet.create({
  head: {minHeight: 44, flexDirection: 'row', alignItems: 'center'},
  clear: {paddingRight: 0},
  gap: {marginTop: 8},
});

export default PlainItemSheet;
