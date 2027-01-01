import React, {useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {COLORS} from '../store/slice';
import {Button, Field, Icon, Sheet} from '../ui/kit';
import {toneColor, toneName, useTheme} from '../ui/theme';
import {tidy} from '../logic/text';
import {page} from './page';

const ListForm = ({title, initial, onSave, onClose}) => {
  const theme = useTheme();
  const [name, setName] = useState(initial.name);
  const [color, setColor] = useState(initial.color);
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
        placeholder="Liste adı"
        accessibilityLabel="Liste adı"
        maxLength={40}
        onSubmitEditing={save}
      />
      <View style={styles.colors}>
        {COLORS.map(key => (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityLabel={toneName(key)}
            accessibilityState={{checked: key === color}}
            onPress={() => setColor(key)}
            style={styles.target}>
            <View
              style={[styles.swatch, {backgroundColor: toneColor(key, theme)}]}>
              {key === color && (
                <Icon name="check" size={18} color={theme.sheet} />
              )}
            </View>
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  colors: {flexDirection: 'row', marginHorizontal: -8},
  target: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ListForm;
