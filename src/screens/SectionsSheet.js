import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {useDispatch} from 'react-redux';
import {actions} from '../store/slice';
import {tidy} from '../logic/text';
import {Chip, Field, IconButton, Sheet, Txt} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {page} from './page';

const SectionRow = ({section, onRename, onRemove}) => {
  const theme = useTheme();
  const [name, setName] = useState(section.name);
  return (
    <View style={page.row}>
      <Field
        value={name}
        onChangeText={text => {
          setName(text);
          // Boş ad kaydedilmez; önceki ad durur.
          if (tidy(text)) {
            onRename(tidy(text));
          }
        }}
        onEndEditing={() => !tidy(name) && setName(section.name)}
        accessibilityLabel={`${section.name} bölümünün adı`}
        maxLength={40}
        style={page.fill}
      />
      <IconButton
        name="trash"
        label={`${section.name} bölümünü sil`}
        color={theme.muted}
        style={styles.end}
        onPress={onRemove}
      />
    </View>
  );
};

const SectionsSheet = ({list, onClose}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const [text, setText] = useState('');
  const [removed, setRemoved] = useState(null);
  const add = () => {
    if (tidy(text)) {
      dispatch(actions.addSection(list.id, tidy(text)));
      setText('');
    }
  };
  return (
    <Sheet title="Bölümler" onClose={onClose}>
      {list.sections.map((section, index) => (
        <SectionRow
          key={section.id}
          section={section}
          onRename={name =>
            dispatch(
              actions.renameSection({listId: list.id, id: section.id, name}),
            )
          }
          onRemove={() => {
            dispatch(actions.removeSection({listId: list.id, id: section.id}));
            setRemoved({section, index});
          }}
        />
      ))}
      {removed && (
        <View style={page.wrap}>
          <Chip
            label={`${removed.section.name} silindi, geri al`}
            onPress={() => {
              dispatch(actions.restoreSection({listId: list.id, ...removed}));
              setRemoved(null);
            }}
          />
        </View>
      )}
      <View style={page.row}>
        <Field
          value={text}
          onChangeText={setText}
          onSubmitEditing={add}
          submitBehavior="submit"
          returnKeyType="done"
          placeholder="Yeni bölüm"
          accessibilityLabel="Yeni bölüm"
          maxLength={40}
          style={page.fill}
        />
        <IconButton
          name="plus"
          label="Bölüm ekle"
          weight={2}
          style={styles.end}
          onPress={add}
        />
      </View>
      <Txt kind="small" color={theme.muted}>
        Bir bölümü silmek içindeki maddeleri silmez.
      </Txt>
    </Sheet>
  );
};

const styles = StyleSheet.create({end: {marginRight: -12}});

export default SectionsSheet;
