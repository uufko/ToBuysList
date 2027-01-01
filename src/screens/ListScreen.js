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
import {animate, Button, Chip, Empty, Icon, IconButton, Sheet, Txt} from '../ui/kit';
import {Tone, useTheme} from '../ui/theme';
import {Progress} from './Home';
import CatalogSheet from './CatalogSheet';
import ItemSheet from './ItemSheet';
import ListForm from './ListForm';
import {page} from './page';

const WHITE = '#FFFFFF';

const CheckBox = ({checked}) => {
  const theme = useTheme();
  const [scale] = useState(() => new Animated.Value(checked ? 1 : 0));
  useEffect(() => {
    const animation = animate(scale, checked ? 1 : 0, 160);
    animation.start();
    return () => animation.stop();
  }, [checked, scale]);
  return (
    <View style={[styles.box, {borderColor: theme.accent}]}>
      <Animated.View
        style={[
          styles.boxFill,
          {backgroundColor: theme.accent, transform: [{scale}]},
        ]}>
        <Icon name="check" size={18} color={theme.onAccent} />
      </Animated.View>
    </View>
  );
};

const ItemRow = memo(({item, onToggle, onEdit}) => {
  const theme = useTheme();
  const total = itemTotal(item);
  const amount = formatQty(item.qty, item.unit);
  const plain = item.qty === 1 && item.unit === 'adet';
  return (
    <View style={[styles.item, {backgroundColor: theme.card}]}>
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
          {total > 0 && <Txt kind="small">{formatMoney(total)}</Txt>}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.name} ürününü düzenle`}
        android_ripple={{color: theme.line}}
        onPress={() => onEdit(item)}
        style={styles.edit}>
        {plain ? (
          <Icon name="edit" size={20} color={theme.muted} />
        ) : (
          <Txt kind="label" color={theme.onTint}>
            {amount}
          </Txt>
        )}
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
          backgroundColor: theme.card,
          borderColor: theme.line,
          paddingBottom: 10 + (keyboard ? 0 : insets.bottom),
        },
      ]}>
      {options.length > 0 && (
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
      <View style={[page.bar, styles.addRow]}>
        <View
          style={[
            styles.input,
            {backgroundColor: theme.field, borderColor: theme.line},
          ]}>
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => add(text)}
            submitBehavior="submit"
            returnKeyType="done"
            placeholder="Ürün ekle, örneğin 2 kg elma"
            placeholderTextColor={theme.muted}
            selectionColor={theme.accent}
            accessibilityLabel="Ürün ekle"
            maxLength={300}
            style={[styles.inputText, {color: theme.ink}]}
          />
          <IconButton
            name="catalog"
            label="Ürünlerim"
            color={theme.muted}
            onPress={onCatalog}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Listeye ekle"
          accessibilityState={{disabled: !text.trim()}}
          onPress={() => add(text)}
          style={[styles.add, {backgroundColor: theme.accent}]}>
          <Icon name="plus" size={28} color={theme.onAccent} />
        </Pressable>
      </View>
    </View>
  );
};

const Menu = ({rows, title, onClose}) => {
  const theme = useTheme();
  return (
    <Sheet title={title} onClose={onClose}>
      <View>
        {rows.map(([icon, label, run]) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            android_ripple={{color: theme.line}}
            onPress={() => {
              onClose();
              run();
            }}
            style={styles.menuRow}>
            <Icon name={icon} color={theme.muted} />
            <Txt style={page.fill}>{label}</Txt>
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
};

const Content = ({list, go, notify, keyboard}) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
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
      <View style={[styles.header, {backgroundColor: theme.base, paddingTop: insets.top}]}>
        <View style={page.bar}>
          <IconButton
            name="back"
            label="Listelerime dön"
            color={WHITE}
            onPress={() => go({name: 'home'})}
          />
          {query === null ? (
            <Txt
              kind="title"
              color={WHITE}
              numberOfLines={1}
              style={page.fill}>
              {list.name}
            </Txt>
          ) : (
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Listede ara"
              placeholderTextColor="rgba(255,255,255,0.8)"
              selectionColor={WHITE}
              accessibilityLabel="Listede ara"
              style={styles.search}
            />
          )}
          {count > 0 && (
            <IconButton
              name={query === null ? 'search' : 'close'}
              label={query === null ? 'Listede ara' : 'Aramayı kapat'}
              color={WHITE}
              onPress={() => setQuery(query === null ? '' : null)}
            />
          )}
          <IconButton
            name="more"
            label="Liste seçenekleri"
            color={WHITE}
            onPress={() => setSheet('menu')}
          />
        </View>
        {count > 0 && (
          <View style={[page.bar, styles.summary]}>
            <Progress done={doneCount} total={count} />
            <View style={page.row}>
              <Txt kind="label" color={WHITE} style={page.fill}>
                {doneCount} / {count} alındı
              </Txt>
              {total > 0 && (
                <Txt kind="label" color={WHITE}>
                  Tahmini {formatMoney(total)}
                  {priced < count && ` (${priced} ürün)`}
                </Txt>
              )}
            </View>
          </View>
        )}
      </View>
      <SectionList
        sections={data}
        keyExtractor={item => item.id}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[page.content, styles.list]}
        ListEmptyComponent={
          query ? (
            <Empty icon="search" title="Bu listede öyle bir ürün yok" />
          ) : (
            <Empty
              icon="basket"
              title="Ne alacaksın?"
              text="Aşağıya yaz ya da önerilere dokun. Virgülle ayırıp hepsini bir kerede ekleyebilirsin."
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
              style={[page.row, styles.sectionHead]}>
              <Icon name="basketCheck" size={20} color={theme.muted} />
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
            <View style={[page.row, styles.sectionHead]}>
              <Icon name={section.key} size={20} color={theme.accent} />
              <Txt kind="label" accessibilityRole="header">
                {section.title}
              </Txt>
            </View>
          )
        }
        renderItem={({item}) => (
          <ItemRow item={item} onToggle={toggle} onEdit={setEditing} />
        )}
        ListFooterComponent={
          doneCount > 0 && !query ? (
            <View style={styles.finish}>
              {allDone && (
                <Txt kind="heading" style={styles.center}>
                  Hepsi tamam!
                </Txt>
              )}
              <Button
                quiet={!allDone}
                icon="basketCheck"
                label="Alışverişi bitir"
                onPress={finish}
              />
              <Txt kind="small" style={styles.center}>
                {allDone
                  ? 'Aldıkların geçmişe kaydedilir.'
                  : 'Aldıkların geçmişe kaydedilir, kalanlar listede durur.'}
              </Txt>
            </View>
          ) : null
        }
      />
      <AddBar keyboard={keyboard} list={list} onCatalog={() => setSheet('catalog')} />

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
  return list ? (
    <Tone color={list.color}>
      <Content list={list} {...props} />
    </Tone>
  ) : null;
};

const styles = StyleSheet.create({
  header: {paddingBottom: 4},
  search: {flex: 1, fontSize: 18, color: WHITE, minHeight: 48},
  summary: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 12,
    minHeight: 0,
  },
  list: {gap: 6},
  sectionHead: {minHeight: 40, marginTop: 6},
  item: {
    borderRadius: 12,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  itemMain: {
    flex: 1,
    minHeight: 60,
    paddingVertical: 8,
    paddingLeft: 14,
    gap: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemName: {fontSize: 18, lineHeight: 25},
  struck: {textDecorationLine: 'line-through'},
  box: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  boxFill: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  edit: {
    minWidth: 60,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finish: {gap: 8, paddingVertical: 16},
  center: {textAlign: 'center'},
  addBar: {borderTopWidth: 1, paddingTop: 10, gap: 8},
  options: {gap: 8, paddingHorizontal: 16},
  addRow: {paddingHorizontal: 16, gap: 10},
  input: {
    flex: 1,
    minHeight: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    paddingLeft: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputText: {flex: 1, fontSize: 17, minHeight: 50},
  add: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuRow: {
    minHeight: 54,
    gap: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default ListScreen;
