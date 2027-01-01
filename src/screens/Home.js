import React, {useState} from 'react';
import {FlatList, Pressable, StyleSheet, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {actions, newList, nextColor} from '../store/slice';
import {
  Button,
  Empty,
  Header,
  IconButton,
  Segmented,
  Sheet,
  Txt,
} from '../ui/kit';
import {toneColor, useTheme} from '../ui/theme';
import ListForm from './ListForm';
import {page} from './page';

const MODES = [
  ['system', 'Sistem'],
  ['light', 'Açık'],
  ['dark', 'Koyu'],
];

export const Dot = ({color}) => {
  const theme = useTheme();
  return (
    <View style={[styles.dot, {backgroundColor: toneColor(color, theme)}]} />
  );
};

const ListRow = ({list, onPress}) => {
  const theme = useTheme();
  const open = list.items.filter(item => !item.done);
  const status = !list.items.length
    ? 'Henüz ürün yok'
    : open.length
    ? `${open.length} ürün kaldı`
    : 'Hepsi alındı';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${list.name}, ${status}`}
      android_ripple={{color: theme.line}}
      onPress={onPress}
      style={[page.row, styles.row, {borderColor: theme.line}]}>
      <Dot color={list.color} />
      <View style={page.fill}>
        <Txt kind="strong" numberOfLines={1}>
          {list.name}
        </Txt>
        <Txt kind="small" numberOfLines={1}>
          {open.length ? open.map(item => item.name).join(', ') : status}
        </Txt>
      </View>
      {open.length > 0 && <Txt color={theme.muted}>{open.length}</Txt>}
    </Pressable>
  );
};

const Home = ({go}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const {lists, themeMode} = useSelector(state => state.shop);
  const [creating, setCreating] = useState(false);
  const [settings, setSettings] = useState(false);

  return (
    <View style={page.fill}>
      <Header title="Listelerim">
        <IconButton
          name="history"
          label="Geçmiş alışverişler"
          color={theme.muted}
          onPress={() => go({name: 'history'})}
        />
        <IconButton
          name="settings"
          label="Görünüm ve gizlilik"
          color={theme.muted}
          onPress={() => setSettings(true)}
        />
      </Header>
      <FlatList
        data={lists}
        keyExtractor={list => list.id}
        contentContainerStyle={page.content}
        ListEmptyComponent={<Empty icon="basket" title="İlk listeni oluştur" />}
        renderItem={({item}) => (
          <ListRow
            list={item}
            onPress={() => go({name: 'list', id: item.id})}
          />
        )}
      />
      <View style={styles.bottom}>
        <Button
          icon="plus"
          label="Yeni liste"
          quiet={lists.length > 0}
          onPress={() => setCreating(true)}
        />
      </View>
      {creating && (
        <ListForm
          title="Yeni liste"
          initial={{name: '', color: nextColor(lists)}}
          onClose={() => setCreating(false)}
          onSave={({name, color}) => {
            const list = newList(name, color);
            dispatch(actions.createList(list));
            setCreating(false);
            go({name: 'list', id: list.id});
          }}
        />
      )}
      {settings && (
        <Sheet title="Görünüm ve gizlilik" onClose={() => setSettings(false)}>
          <Segmented
            value={themeMode}
            onChange={mode => dispatch(actions.setThemeMode(mode))}
            options={MODES}
          />
          <Txt kind="small" style={styles.note}>
            Listelerin bu telefonda saklanır, uygulama internete bağlanmaz.
            Google yedeklemen açıksa yeni telefonuna da taşınır.
          </Txt>
        </Sheet>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {minHeight: 72, gap: 14, paddingVertical: 12},
  dot: {width: 10, height: 10, borderRadius: 5},
  bottom: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  note: {marginVertical: 8},
});

export default Home;
