import React, {memo, useCallback, useEffect, useMemo, useState} from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  SectionList,
  Share,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {actions, newList} from '../store/slice';
import {groupItems, shareText, suggest} from '../logic/lists';
import {formatMoney, formatQty, itemTotal, sumItems} from '../logic/quantity';
import {nanoid} from '@reduxjs/toolkit';
import {
  ActionRow,
  animate,
  Button,
  Chip,
  Empty,
  Icon,
  IconButton,
  Sheet,
  Txt,
} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {Dot} from './Home';
import CatalogSheet from './CatalogSheet';
import ItemSheet from './ItemSheet';
import ListForm from './ListForm';
import {page} from './page';

const CheckBox = ({checked}) => {
  const theme = useTheme();
  const [scale] = useState(() => new Animated.Value(checked ? 1 : 0));
  useEffect(() => {
    const animation = animate(scale, checked ? 1 : 0, 160);
    animation.start();
    return () => animation.stop();
  }, [checked, scale]);
  return (
    <View
      style={[styles.box, {borderColor: checked ? theme.line : theme.muted}]}>
      <Animated.View
        style={[
          styles.boxFill,
          {backgroundColor: theme.line, transform: [{scale}]},
        ]}>
        <Icon name="check" size={16} color={theme.muted} />
      </Animated.View>
    </View>
  );
};

const ItemRow = memo(({item, onToggle, onEdit}) => {
  const theme = useTheme();
  const total = itemTotal(item);
  const amount = formatQty(item.qty, item.unit);
  return (
    <View style={[page.row, {borderColor: theme.line}]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{checked: item.done}}
        accessibilityLabel={`${item.name}, ${amount}`}
        android_ripple={{color: theme.line}}
        onPress={() => onToggle(item.id)}
        style={styles.itemMain}>
        <CheckBox checked={item.done} />
        <View style={page.fill}>
          <Txt
            style={[styles.itemName, item.done && styles.struck]}
            color={item.done ? theme.muted : theme.ink}>
            {item.name}
          </Txt>
          {total > 0 && !item.done && (
            <Txt kind="small">{formatMoney(total)}</Txt>
          )}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.name} ürününü düzenle`}
        android_ripple={{color: theme.line}}
        onPress={() => onEdit(item)}
        style={styles.edit}>
        <Txt color={theme.muted}>
          {item.unit === 'adet' ? amount.replace(' adet', '') : amount}
        </Txt>
      </Pressable>
    </View>
  );
});

const AddBar = ({list, onCatalog, keyboard}) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const catalog = useSelector(state => state.shop.catalog);
  const [text, setText] = useState('');
  // Yalnızca son yazılan ürün aranır: "süt, ekm" -> "ekm".
  const query = text.split(/[,;]/).pop();
  const options = useMemo(
    () => suggest(catalog, list.items, query),
    [catalog, list.items, query],
  );
  // Öneriler yalnızca ürün eklerken görünür, alışverişte yer kaplamaz.
  const adding = keyboard || text !== '' || list.items.length === 0;
  const add = value => {
    if (value.trim()) {
      dispatch(actions.addItems(list.id, value));
      setText('');
    }
  };
  return (
    <View
      style={[
        styles.addBar,
        {
          backgroundColor: theme.bg,
          paddingBottom: 8 + (keyboard ? 0 : insets.bottom),
        },
      ]}>
      {adding && options.length > 0 && (
        <ScrollView
          horizontal
          keyboardShouldPersistTaps="always"
          showsHorizontalScrollIndicator={false}
          accessibilityLabel="Öneriler"
          contentContainerStyle={styles.options}>
          {options.map(name => (
            <Chip
              key={name}
              label={name}
              onPress={() =>
                add([...text.split(/[,;]/).slice(0, -1), name].join(','))
              }
            />
          ))}
        </ScrollView>
      )}
      <View style={styles.inputArea}>
        <View style={[styles.input, {backgroundColor: theme.surface}]}>
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => add(text)}
            submitBehavior="submit"
            returnKeyType="done"
            placeholder="Ürün ekle"
            placeholderTextColor={theme.muted}
            selectionColor={theme.accent}
            accessibilityLabel="Ürün ekle"
            maxLength={300}
            style={[styles.inputText, {color: theme.ink}]}
          />
          {text.trim() ? (
            <IconButton
              name="plus"
              label="Listeye ekle"
              color={theme.accent}
              onPress={() => add(text)}
            />
          ) : (
            <IconButton
              name="catalog"
              label="Ürünlerim"
              color={theme.muted}
              onPress={onCatalog}
            />
          )}
        </View>
      </View>
    </View>
  );
};

const Menu = ({rows, title, onClose}) => (
  <Sheet title={title} onClose={onClose}>
    <View>
      {rows.map(([icon, label, run]) => (
        <ActionRow
          key={label}
          icon={icon}
          label={label}
          onPress={() => {
            onClose();
            run();
          }}
        />
      ))}
    </View>
  </Sheet>
);

const Content = ({list, go, notify, keyboard}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const lists = useSelector(state => state.shop.lists);
  const [sheet, setSheet] = useState(null);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState(null);
  const [hideDone, setHideDone] = useState(false);

  const {sections, done} = useMemo(
    () => groupItems(list.items, query ?? ''),
    [list.items, query],
  );
  const doneCount = list.items.filter(item => item.done).length;
  const count = list.items.length;
  const priced = list.items.filter(item => item.price !== null).length;
  const total = sumItems(list.items);
  const allDone = count > 0 && doneCount === count;

  const data = useMemo(
    () =>
      done.length
        ? [
            ...sections,
            {key: 'done', title: 'Alınanlar', data: hideDone ? [] : done},
          ]
        : sections,
    [sections, done, hideDone],
  );

  const toggle = useCallback(
    id => dispatch(actions.toggleItem({listId: list.id, id})),
    [dispatch, list.id],
  );

  const finish = () => {
    const id = nanoid(8);
    dispatch(actions.finishShopping(list.id, id));
    notify('Alışveriş geçmişe kaydedildi', 'Geri al', () =>
      dispatch(actions.undoFinish(id)),
    );
  };
  const removeItem = item => {
    const index = list.items.findIndex(x => x.id === item.id);
    setEditing(null);
    dispatch(actions.removeItem({listId: list.id, id: item.id}));
    notify(`${item.name} silindi`, 'Geri al', () =>
      dispatch(actions.restoreItem({listId: list.id, item, index})),
    );
  };
  const removeList = () => {
    const index = lists.findIndex(x => x.id === list.id);
    dispatch(actions.removeList(list.id));
    go({name: 'home'});
    notify(`${list.name} silindi`, 'Geri al', () =>
      dispatch(actions.restoreList({list, index})),
    );
  };
  const copyList = () => {
    const copy = newList(`${list.name} (kopya)`, list.color, list.items);
    dispatch(actions.createList(copy));
    go({name: 'list', id: copy.id});
    notify('Liste kopyalandı');
  };
  const share = () =>
    Share.share({message: shareText(list)}).catch(() =>
      notify('Paylaşım açılamadı'),
    );

  return (
    <View style={page.fill}>
      <View style={styles.bar}>
        <IconButton
          name="back"
          label="Listelerime dön"
          onPress={() => go({name: 'home'})}
        />
        {query === null ? (
          <View style={styles.name}>
            <Dot color={list.color} />
            <Txt kind="heading" numberOfLines={1} style={styles.shrink}>
              {list.name}
            </Txt>
          </View>
        ) : (
          <TextInput
            autoFocus
            value={query}
            onChangeText={setQuery}
            placeholder="Listede ara"
            placeholderTextColor={theme.muted}
            selectionColor={theme.accent}
            accessibilityLabel="Listede ara"
            style={[styles.search, {color: theme.ink}]}
          />
        )}
        {count > 0 && (
          <IconButton
            name={query === null ? 'search' : 'close'}
            label={query === null ? 'Listede ara' : 'Aramayı kapat'}
            color={theme.muted}
            onPress={() => setQuery(query === null ? '' : null)}
          />
        )}
        <IconButton
          name="more"
          label="Liste seçenekleri"
          color={theme.muted}
          onPress={() => setSheet('menu')}
        />
      </View>
      {count > 0 && (
        <View style={styles.summary}>
          <View style={styles.totals}>
            <Txt kind="small" style={page.fill}>
              {doneCount} / {count} alındı
            </Txt>
            {total > 0 && (
              <Txt kind="label" color={theme.ink}>
                {priced < count ? 'En az' : 'Tahmini'} {formatMoney(total)}
              </Txt>
            )}
          </View>
          {/* Başlığın ayraç çizgisi ilerlemeyi de gösterir. */}
          <View style={[styles.track, {backgroundColor: theme.line}]}>
            <View
              style={[
                styles.progress,
                {
                  backgroundColor: theme.accent,
                  width: `${(doneCount / count) * 100}%`,
                },
              ]}
            />
          </View>
        </View>
      )}
      <SectionList
        sections={data}
        keyExtractor={item => item.id}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={page.content}
        ListEmptyComponent={
          query ? (
            <Empty icon="search" title="Bu listede öyle bir ürün yok" />
          ) : (
            <Empty
              icon="basket"
              title="Ne alacaksın?"
              text="Virgülle ayırıp hepsini bir kerede yazabilirsin."
            />
          )
        }
        renderSectionHeader={({section}) =>
          section.key === 'done' ? (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{expanded: !hideDone}}
              accessibilityLabel={`Alınanlar, ${done.length} ürün`}
              onPress={() => setHideDone(!hideDone)}
              style={styles.sectionHead}>
              <Txt kind="label" style={page.fill}>
                Alınanlar ({done.length})
              </Txt>
              <Icon
                name={hideDone ? 'chevron' : 'down'}
                size={20}
                color={theme.muted}
              />
            </Pressable>
          ) : (
            <Txt
              kind="label"
              accessibilityRole="header"
              style={styles.sectionTitle}>
              {section.title}
            </Txt>
          )
        }
        renderItem={({item}) => (
          <ItemRow item={item} onToggle={toggle} onEdit={setEditing} />
        )}
        ListFooterComponent={
          doneCount > 0 && !query ? (
            <View style={styles.finish}>
              <Button
                quiet={!allDone}
                label="Alışverişi bitir"
                onPress={finish}
              />
            </View>
          ) : null
        }
      />
      <AddBar
        keyboard={keyboard}
        list={list}
        onCatalog={() => setSheet('catalog')}
      />

      {editing && (
        <ItemSheet
          item={editing}
          onClose={() => setEditing(null)}
          onDelete={() => removeItem(editing)}
          onSave={item => {
            dispatch(actions.updateItem({listId: list.id, item}));
            setEditing(null);
          }}
        />
      )}
      {sheet === 'catalog' && (
        <CatalogSheet list={list} onClose={() => setSheet(null)} />
      )}
      {sheet === 'edit' && (
        <ListForm
          title="Listeyi düzenle"
          initial={list}
          onClose={() => setSheet(null)}
          onSave={changes => {
            dispatch(actions.updateList({id: list.id, ...changes}));
            setSheet(null);
          }}
        />
      )}
      {sheet === 'menu' && (
        <Menu
          title={list.name}
          onClose={() => setSheet(null)}
          rows={[
            count > 0 && ['share', 'Listeyi paylaş', share],
            count > 0 && ['copy', 'Listeyi kopyala', copyList],
            ['edit', 'Adını ve rengini değiştir', () => setSheet('edit')],
            doneCount > 0 && [
              'replay',
              'Tüm işaretleri kaldır',
              () => dispatch(actions.uncheckAll(list.id)),
            ],
            ['trash', 'Listeyi sil', removeList],
          ].filter(Boolean)}
        />
      )}
    </View>
  );
};

const ListScreen = ({id, ...props}) => {
  const list = useSelector(state => state.shop.lists.find(x => x.id === id));
  return list ? <Content list={list} {...props} /> : null;
};

const styles = StyleSheet.create({
  bar: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    height: 56,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {flex: 1, gap: 10, flexDirection: 'row', alignItems: 'center'},
  shrink: {flexShrink: 1},
  search: {flex: 1, fontSize: 17, minHeight: 48},
  summary: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 20,
    gap: 10,
  },
  totals: {flexDirection: 'row', alignItems: 'center', gap: 12},
  track: {height: 2, borderRadius: 1, overflow: 'hidden'},
  progress: {height: 2},
  sectionHead: {
    minHeight: 48,
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {paddingTop: 20, paddingBottom: 2},
  itemMain: {
    flex: 1,
    minHeight: 58,
    paddingVertical: 10,
    gap: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemName: {fontSize: 17, lineHeight: 23},
  struck: {textDecorationLine: 'line-through'},
  box: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  boxFill: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  edit: {
    minWidth: 64,
    minHeight: 58,
    paddingLeft: 12,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  finish: {paddingTop: 20},
  addBar: {paddingTop: 8, gap: 8},
  options: {gap: 8, paddingHorizontal: 20, paddingVertical: 4},
  input: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    minHeight: 50,
    paddingLeft: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputText: {flex: 1, fontSize: 16, minHeight: 50},
  inputArea: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
});

export default ListScreen;
