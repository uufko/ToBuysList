import React, {useEffect, useRef, useState} from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {KINDS} from '../logic/kinds';
import {tidy} from '../logic/text';
import {Button, IconButton, Txt} from '../ui/kit';
import {SEMIBOLD, TONE_KEYS, toneName, toneOf, useTheme} from '../ui/theme';
import {page} from './page';

const ListForm = ({title, action, initial, onSave, onClose}) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {height} = useWindowDimensions();
  const input = useRef(null);
  const [name, setName] = useState(initial.name);
  const [color, setColor] = useState(initial.color);
  const [kind, setKind] = useState(initial.kind);
  const tone = toneOf(color, theme);
  // autoFocus pencere açılmadan çalışır ve klavyeyi getirmez.
  useEffect(() => {
    const timer = setTimeout(() => input.current?.focus(), 350);
    return () => clearTimeout(timer);
  }, []);
  const save = () =>
    tidy(name)
      ? onSave({name: tidy(name), color, kind})
      : input.current?.focus();
  // Yatay telefonda düğme içerikle kayar; ad alanını örtmez.
  const short = height < 480;
  const submit = (
    <View
      style={[
        page.column,
        styles.bottom,
        {paddingBottom: Math.max(insets.bottom + 12, 24)},
      ]}>
      <Button label={action} dimmed={!tidy(name)} onPress={save} />
    </View>
  );
  return (
    <Modal
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior="padding"
        style={[
          page.fill,
          {
            backgroundColor: theme.bg,
            paddingTop: Math.max(insets.top, short ? 0 : 40),
            paddingLeft: insets.left,
            paddingRight: insets.right,
          },
        ]}>
        <View style={[page.column, styles.top]}>
          <IconButton
            name="close"
            label="Vazgeç"
            weight={2}
            onPress={onClose}
          />
        </View>
        <ScrollView
          style={page.fill}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[page.column, styles.body]}>
          <Txt
            kind="label"
            accessibilityRole="header"
            color={theme.muted}
            style={styles.inset}>
            {title}
          </Txt>
          <TextInput
            disableFullscreenUI
            ref={input}
            value={name}
            onChangeText={setName}
            onSubmitEditing={save}
            submitBehavior="submit"
            returnKeyType="done"
            placeholder="Liste adı"
            placeholderTextColor={theme.muted}
            selectionColor={theme.ring}
            cursorColor={tone.mark}
            accessibilityLabel="Liste adı"
            maxLength={40}
            style={[styles.name, {color: tone.mark}]}
          />
          <View accessibilityLabel="Liste rengi" style={styles.colors}>
            {TONE_KEYS.map(key => {
              const {solid} = toneOf(key, theme);
              const selected = key === color;
              return (
                <Pressable
                  key={key}
                  accessibilityRole="radio"
                  accessibilityLabel={toneName(key)}
                  accessibilityState={{checked: selected}}
                  onPress={() => setColor(key)}
                  style={styles.target}>
                  <View
                    style={[
                      styles.ring,
                      {borderColor: selected ? tone.mark : theme.bg},
                    ]}>
                    <View
                      style={[
                        styles.swatch,
                        selected && styles.chosen,
                        {backgroundColor: solid},
                      ]}
                    />
                  </View>
                </Pressable>
              );
            })}
          </View>
          <Txt
            kind="label"
            accessibilityRole="header"
            color={theme.muted}
            style={styles.question}>
            Nasıl bir liste?
          </Txt>
          <View style={styles.kinds}>
            {KINDS.map(({key, label, note}) => {
              const selected = key === kind;
              return (
                <Pressable
                  key={key}
                  accessibilityRole="radio"
                  accessibilityLabel={`${label}, ${note}`}
                  accessibilityState={{checked: selected}}
                  onPress={() => setKind(key)}
                  style={[
                    styles.kind,
                    selected && {backgroundColor: tone.soft},
                  ]}>
                  <Txt
                    style={styles.kindName}
                    color={selected ? tone.onSoft : theme.ink}>
                    {label}
                  </Txt>
                  <Txt
                    style={styles.kindNote}
                    color={selected ? tone.onSoft : theme.muted}>
                    {note}
                  </Txt>
                </Pressable>
              );
            })}
          </View>
          {short && submit}
        </ScrollView>
        {!short && submit}
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  top: {paddingHorizontal: 12},
  body: {paddingTop: 16, paddingBottom: 16},
  inset: {paddingHorizontal: 24},
  name: {
    minHeight: 56,
    paddingHorizontal: 24,
    paddingVertical: 0,
    fontFamily: SEMIBOLD,
    fontSize: 34,
    letterSpacing: -0.85,
  },
  colors: {
    paddingHorizontal: 19,
    paddingTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  target: {
    flex: 1,
    maxWidth: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: {width: 36, height: 36, borderRadius: 18},
  chosen: {width: 30, height: 30, borderRadius: 15},
  question: {paddingHorizontal: 24, paddingTop: 28, paddingBottom: 10},
  kinds: {paddingHorizontal: 12, gap: 4},
  kind: {
    minHeight: 70,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 22,
    justifyContent: 'center',
    gap: 2,
  },
  kindName: {fontFamily: SEMIBOLD, fontSize: 19, lineHeight: 25},
  kindNote: {fontSize: 15, lineHeight: 21},
  bottom: {paddingHorizontal: 24, paddingTop: 8},
});

export default ListForm;
