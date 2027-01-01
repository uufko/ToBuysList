import React, {useState} from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {actions, newList, nextColor} from '../store/slice';
import {formatMoney, sumItems} from '../logic/quantity';
import {Button, Chip, Empty, IconButton, Sheet, Txt} from '../ui/kit';
import {toneBase, useTheme} from '../ui/theme';
import ListForm from './ListForm';
import {page} from './page';

const WHITE = '#FFFFFF';
const MODES = [
  ['system', 'Sistem'],
  ['light', 'Açık'],
  ['dark', 'Koyu'],
];

export const Progress = ({done, total}) => (
  <View style={styles.track}>
    <View
      style={[styles.bar, {width: `${total ? (done / total) * 100 : 0}%`}]}
    />
  </View>
);

const ListCard = ({list, onPress}) => {
  const open = list.items.filter(item => !item.done);
  const done = list.items.length - open.length;
  const total = sumItems(list.items);
  const names = open.slice(0, 4).map(item => item.name);
  const rest = open.length - names.length;
  const status = !list.items.length
    ? 'Henüz ürün yok'
    : open.length
    ? `${open.length} ürün kaldı`
    : 'Hepsi alındı';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${list.name}, ${status}`}
      android_ripple={{color: 'rgba(255,255,255,0.2)'}}
      onPress={onPress}
      style={[styles.card, {backgroundColor: toneBase(list.color)}]}>
      <Txt kind="title" color={WHITE} numberOfLines={2}>
        {list.name}
      </Txt>
      {names.length > 0 && (
        <Txt color={WHITE} numberOfLines={2}>
          {names.join(', ')}
          {rest > 0 && ` ve ${rest} ürün daha`}
        </Txt>
      )}
      {list.items.length > 0 && (
        <Progress done={done} total={list.items.length} />
      )}
      <View style={page.row}>
        <Txt kind="label" color={WHITE} style={page.fill}>
          {status}
        </Txt>
        {total > 0 && (
          <Txt kind="label" color={WHITE}>
            {formatMoney(total)}
          </Txt>
        )}
      </View>
    </Pressable>
  );
};

const Home = ({go}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const {lists, themeMode} = useSelector(state => state.shop);
  const [creating, setCreating] = useState(false);
  const [settings, setSettings] = useState(false);
  const wide = useWindowDimensions().width >= 700;

  return (
    <View style={page.fill}>
      <View style={[page.bar, styles.top, wide && styles.wide]}>
        <Txt kind="title" style={page.fill}>
          Listelerim
        </Txt>
        <IconButton
          name="history"
          label="Geçmiş alışverişler"
          onPress={() => go({name: 'history'})}
        />
        <IconButton
          name="settings"
          label="Görünüm ve gizlilik"
          onPress={() => setSettings(true)}
        />
      </View>
      <FlatList
        key={wide ? 'wide' : 'narrow'}
        data={lists}
        numColumns={wide ? 2 : 1}
        columnWrapperStyle={wide ? styles.columns : undefined}
        keyExtractor={list => list.id}
        contentContainerStyle={[page.content, wide && styles.wide]}
        ListEmptyComponent={
          <Empty
            icon="basket"
            title="İlk listeni oluştur"
            text="Market, pazar ya da ofis için ayrı listeler tutabilirsin."
          />
        }
        renderItem={({item}) => (
          <View style={wide && styles.half}>
            <ListCard
              list={item}
              onPress={() => go({name: 'list', id: item.id})}
            />
          </View>
        )}
      />
      <View style={[page.bar, styles.bottom]}>
        <Button
          icon="plus"
          label="Yeni liste"
          onPress={() => setCreating(true)}
          style={page.fill}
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
          <View style={page.wrap}>
            {MODES.map(([mode, label]) => (
              <Chip
                key={mode}
                label={label}
                selected={mode === themeMode}
                onPress={() => dispatch(actions.setThemeMode(mode))}
              />
            ))}
          </View>
          <Txt color={theme.muted} style={styles.note}>
            Listelerin bu telefonda saklanır, uygulama internete bağlanmaz.
            Telefonunun Google yedeklemesi açıksa yeni telefonuna da taşınır.
          </Txt>
        </Sheet>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  top: {paddingLeft: 16, paddingRight: 4, paddingTop: 4},
  bottom: {paddingHorizontal: 16, paddingVertical: 10},
  wide: {maxWidth: 1000},
  columns: {gap: 12},
  half: {flex: 1, maxWidth: '50%'},
  card: {
    minHeight: 120,
    padding: 18,
    gap: 8,
    borderRadius: 18,
    borderBottomRightRadius: 4,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.28)',
    overflow: 'hidden',
  },
  bar: {height: 8, borderRadius: 4, backgroundColor: WHITE},
  note: {marginBottom: 8},
});

export default Home;
