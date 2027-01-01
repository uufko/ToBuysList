import React, {useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {COLORS} from '../store/slice';
import {Button, Field, Icon, Sheet, Txt} from '../ui/kit';
import {Tone, toneBase, toneName, useTheme} from '../ui/theme';
import {tidy} from '../logic/text';
import {page} from './page';

const Form = ({title, name, setName, color, setColor, onSave, onClose}) => {
  const theme = useTheme();
  const save = () => onSave({name: tidy(name) || 'Alışveriş', color});
  return (
    <Sheet
      title={title}
      onClose={onClose}
      footer={<Button label="Kaydet" onPress={save} style={page.fill} />}>
      <Field
        autoFocus
        value={name}
        onChangeText={setName}
        placeholder="Hafta sonu, pazar, ofis…"
        accessibilityLabel="Liste adı"
        maxLength={40}
        onSubmitEditing={save}
      />
      <Txt kind="label">Renk</Txt>
      <View style={page.wrap}>
        {COLORS.map(key => (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityLabel={toneName(key)}
            accessibilityState={{checked: key === color}}
            onPress={() => setColor(key)}
            style={[
              styles.swatch,
              {
                backgroundColor: toneBase(key),
                borderColor: key === color ? theme.ink : 'transparent',
              },
            ]}>
            {key === color && <Icon name="check" color="#FFFFFF" />}
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
};

const ListForm = ({title, initial, onSave, onClose}) => {
  const [name, setName] = useState(initial.name);
  const [color, setColor] = useState(initial.color);
  return (
    <Tone color={color}>
      <Form {...{title, name, setName, color, setColor, onSave, onClose}} />
    </Tone>
  );
};

const styles = StyleSheet.create({
  swatch: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ListForm;
