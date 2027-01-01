import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  SectionList,
  Share,
  StatusBar,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {nanoid} from '@reduxjs/toolkit';
import {actions, newList} from '../store/slice';
import {formatDue} from '../logic/dates';
import {hasDue, hasSections} from '../logic/kinds';
import {detailOf, groupList, shareText, suggest} from '../logic/lists';
import {formatMoney, formatQty, itemTotal, sumItems} from '../logic/quantity';
import {
  ActionRow,
  animate,
  Chip,
  Empty,
  Icon,
  IconButton,
  Link,
  Sheet,
  Txt,
} from '../ui/kit';
import {MEDIUM, REGULAR, SEMIBOLD, toneOf, useTheme} from '../ui/theme';
import {useToday} from '../ui/useToday';
import CatalogSheet from './CatalogSheet';
import ItemSheet from './ItemSheet';
import ListForm from './ListForm';
import PlainItemSheet from './PlainItemSheet';
import SectionsSheet from './SectionsSheet';
import {page} from './page';

const CheckBox = ({checked, tone}) => {
  const theme = useTheme();
  const [scale] = useState(() => new Animated.Value(checked ? 1 : 0));
  useEffect(() => {
    const animation = animate(scale, checked ? 1 : 0, 160);
    animation.start();
    return () => animation.stop();
  }, [checked, scale]);
  return (
    <View style={[styles.box, {borderColor: checked ? tone.soft : theme.ring}]}>
      <Animated.View
        style={[
          styles.boxFill,
          {backgroundColor: tone.soft, transform: [{scale}]},
        ]}>
        <Icon name="check" size={16} color={tone.mark} weight={3} />
      </Animated.View>
    </View>
  );
};

const labelOf = (item, kind, today) =>
  kind === 'shopping'
    ? `${item.name}, ${formatQty(item.qty, item.unit)}`
    : [
        item.name,
        hasDue(kind) && item.due && formatDue(item.due, today),
        hasDue(kind) &&
          !item.done &&
          item.due &&
          item.due < today &&
          'tarihi geçti',
        item.note,
      ]
        .filter(Boolean)
        .join(', ');

const ItemRow = memo(({item, kind, tone, today, onToggle, onEdit}) => {
  const theme = useTheme();
  const shopping = kind === 'shopping';
  const {right, below, late} = detailOf(item, kind, today);
  const total = shopping && !item.done ? itemTotal(item) : 0;
  const color = item.done ? theme.muted : theme.ink;
  const edit = () => onEdit(item);
  return (
    <View style={styles.item}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{checked: item.done}}
        accessibilityLabel={labelOf(item, kind, today)}
        accessibilityActions={[{name: 'edit', label: 'Düzenle'}]}
        onAccessibilityAction={event =>
          event.nativeEvent.actionName === 'edit' && edit()
        }
        android_ripple={{color: theme.field}}
        onPress={() => onToggle(item.id)}
        onLongPress={edit}
        style={[styles.itemMain, item.done && styles.itemDone]}>
        <CheckBox checked={item.done} tone={tone} />
        <View style={page.fill}>
          <Txt
            style={[styles.itemName, item.done && styles.struck]}
            color={color}>
            {item.name}
          </Txt>
          {below !== '' && (
            <Txt style={styles.below} color={theme.muted}>
              {below}
            </Txt>
          )}
        </View>
      </Pressable>
      {(right !== '' || total > 0) && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${item.name} ${
            shopping ? 'ürününü' : 'maddesini'
          } düzenle`}
          android_ripple={{color: theme.field}}
          onPress={edit}
          style={styles.edit}>
          {total > 0 && (
            <Txt kind="small" color={theme.muted}>
              {formatMoney(total)}
            </Txt>
          )}
          <Txt
            kind="small"
            color={late ? theme.error : shopping ? color : theme.muted}
            style={[
              styles.right,
              shopping && !item.done && styles.qty,
              late && styles.late,
            ]}>
            {right}
          </Txt>
        </Pressable>
      )}
    </View>
  );
});

const AddBar = ({list, tone, onCatalog, onFinish, keyboard}) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const {height} = useWindowDimensions();
  const input = useRef(null);
  const catalog = useSelector(state => state.shop.catalog);
  const [text, setText] = useState('');
  const shopping = list.kind === 'shopping';
  const sections = hasSections(list.kind) ? list.sections : [];
  // Yeni maddenin gideceği bölüm; bölüm silindiyse ilki.
  const [chosen, setChosen] = useState(sections[0]?.id ?? null);
  const target =
    chosen === null || sections.some(x => x.id === chosen)
      ? sections.length
        ? chosen
        : null
      : sections[0]?.id ?? null;
  // Yalnızca son yazılan ürün aranır: "süt, ekm" -> "ekm".
  const query = text.split(/[,;]/).pop();
  const options = useMemo(
    () => (shopping ? suggest(catalog, list.items, query) : []),
    [shopping, catalog, list.items, query],
  );
  // Öneriler yalnızca eklerken görünür, işaretlerken yer kaplamaz.
  const adding = keyboard || text !== '' || list.items.length === 0;
  // Yatay telefonda klavye açıkken şeride yer kalmaz.
  const strip =
    adding &&
    options.length + sections.length > 0 &&
    !(keyboard && height < 480);
  const add = value => {
    if (value.trim()) {
      dispatch(actions.addItems(list.id, value, undefined, target));
      setText('');
    }
  };
  const filled = text.trim() !== '';
  const paddingBottom = keyboard ? 8 : Math.max(insets.bottom + 4, 28);
  const label = shopping ? 'Ürün ekle' : 'Madde ekle';
  return (
    <View
      style={{
        paddingBottom,
      }}>
      {onFinish && !adding && (
        <Link
          label="Alışverişi bitir"
          color={tone.mark}
          onPress={onFinish}
          style={styles.finish}
        />
      )}
      {strip && (
        <ScrollView
          horizontal
          keyboardShouldPersistTaps="always"
          showsHorizontalScrollIndicator={false}
          accessibilityLabel={shopping ? 'Öneriler' : 'Eklenecek bölüm'}
          style={styles.strip}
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
          {sections.length > 0 &&
            [...sections, {id: null, name: 'Bölümsüz'}].map(section => (
              <Chip
                key={section.id ?? 'yok'}
                label={section.name}
                selected={section.id === target}
                onPress={() => setChosen(section.id)}
              />
            ))}
        </ScrollView>
      )}
      <View style={[page.column, styles.inputArea]}>
        <View style={[styles.input, {backgroundColor: theme.field}]}>
          <TextInput
            disableFullscreenUI
            ref={input}
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => add(text)}
            submitBehavior="submit"
            returnKeyType="done"
            placeholder={label}
            placeholderTextColor={theme.muted}
            selectionColor={theme.ring}
            cursorColor={theme.ink}
            accessibilityLabel={label}
            maxLength={300}
            style={[styles.inputText, {color: theme.ink}]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              shopping && !filled ? 'Ürünlerim' : 'Listeye ekle'
            }
            onPress={() =>
              filled
                ? add(text)
                : shopping
                ? onCatalog()
                : input.current?.focus()
            }
            style={[styles.add, {backgroundColor: tone.solid}]}>
            <Icon name="plus" size={22} color="#FFFFFF" weight={2.4} />
          </Pressable>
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
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const dispatch = useDispatch();
  const today = useToday();
  const lists = useSelector(state => state.shop.lists);
  const [sheet, setSheet] = useState(null);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState(null);
  const [hideDone, setHideDone] = useState(false);

  const shopping = list.kind === 'shopping';
  const tone = useMemo(() => toneOf(list.color, theme), [list.color, theme]);
  const {sections, done} = useMemo(
    () => groupList(list, query ?? ''),
    [list, query],
  );
  const doneCount = list.items.filter(item => item.done).length;
  const count = list.items.length;
  const priced = list.items.filter(item => item.price !== null).length;
  const total = shopping ? sumItems(list.items) : 0;
  const searching = query !== null;
  // Yazarken ve yatay telefonda başlık tek satıra iner, maddelere yer kalır.
  const compact = searching || window.height < 480 || keyboard;
  const doneTitle = shopping ? 'Alınanlar' : 'Tamamlananlar';
  const noun = shopping ? 'ürün' : 'madde';

  const data = useMemo(
    () =>
      done.length
        ? [
            ...sections,
            {key: 'done', title: doneTitle, data: hideDone ? [] : done},
          ]
        : sections,
    [sections, done, hideDone, doneTitle],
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
  const saveItem = item => {
    dispatch(actions.updateItem({listId: list.id, item}));
    setEditing(null);
  };
  const removeDone = () => {
    const rows = list.items
      .map((item, index) => ({item, index}))
      .filter(({item}) => item.done);
    dispatch(actions.removeDone(list.id));
    notify(`${rows.length} madde silindi`, 'Geri al', () =>
      dispatch(actions.restoreItems({listId: list.id, rows})),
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
    const copy = newList(`${list.name} (kopya)`, list.color, list.items, list);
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
      <StatusBar barStyle="light-content" />
      <View
        style={[
          styles.head,
          compact && styles.compactHead,
          {
            backgroundColor: tone.solid,
            paddingTop: Math.max(insets.top, compact ? 24 : 36),
            paddingLeft: insets.left,
            paddingRight: insets.right,
          },
        ]}>
        <View style={[page.column, styles.bar]}>
          <IconButton
            name="back"
            label="Listelerime dön"
            color="#FFFFFF"
            weight={2}
            onPress={() => go({name: 'home'})}
          />
          {searching ? (
            <TextInput
              disableFullscreenUI
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Listede ara"
              placeholderTextColor={tone.pale}
              selectionColor={tone.ring}
              cursorColor="#FFFFFF"
              accessibilityLabel="Listede ara"
              style={styles.search}
            />
          ) : (
            <View style={page.fill}>
              {compact && (
                <Txt
                  kind="strong"
                  accessibilityRole="header"
                  color="#FFFFFF"
                  numberOfLines={1}>
                  {list.name}
                </Txt>
              )}
            </View>
          )}
          {count > 0 && (
            <IconButton
              name={searching ? 'close' : 'search'}
              label={searching ? 'Aramayı kapat' : 'Listede ara'}
              color="#FFFFFF"
              weight={2}
              onPress={() => setQuery(searching ? null : '')}
            />
          )}
          <IconButton
            name="more"
            label="Liste seçenekleri"
            color="#FFFFFF"
            onPress={() => setSheet('menu')}
          />
        </View>
        {!compact && (
          <View style={[page.column, styles.about]}>
            <Txt
              accessibilityRole="header"
              color="#FFFFFF"
              style={styles.title}>
              {list.name}
            </Txt>
            <View style={styles.totals}>
              <Txt kind="small" color={tone.pale}>
                {count === 0
                  ? 'Henüz madde yok'
                  : `${doneCount} / ${count} ${
                      shopping ? 'alındı' : 'tamamlandı'
                    }`}
              </Txt>
              {total > 0 && (
                <Txt kind="label" color="#FFFFFF">
                  {priced < count ? 'En az' : 'Tahmini'} {formatMoney(total)}
                </Txt>
              )}
            </View>
          </View>
        )}
      </View>
      <View
        style={[
          page.fill,
          {paddingLeft: insets.left, paddingRight: insets.right},
        ]}>
        <SectionList
          sections={data}
          keyExtractor={item => item.id}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[page.content, styles.list]}
          ListEmptyComponent={
            query ? (
              <Empty icon="search" title={`Bu listede öyle bir ${noun} yok`} />
            ) : shopping ? (
              <Empty
                title="Ne alacaksın?"
                text="Virgülle ayırıp hepsini bir kerede yazabilirsin."
              />
            ) : (
              <Empty
                title="İlk maddeyi yaz"
                text="Düzenlemek için maddeye uzun bas."
              />
            )
          }
          renderSectionHeader={({section}) =>
            section.key === 'done' ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{expanded: !hideDone}}
                accessibilityLabel={`${doneTitle}, ${done.length} ${noun}`}
                onPress={() => setHideDone(!hideDone)}
                style={styles.doneHead}>
                <Txt
                  color={theme.muted}
                  style={[styles.sectionTitle, page.fill]}>
                  {doneTitle}
                  {hideDone ? ` (${done.length})` : ''}
                </Txt>
                <Icon
                  name={hideDone ? 'next' : 'down'}
                  size={18}
                  weight={2}
                  color={theme.muted}
                />
              </Pressable>
            ) : section.title ? (
              <Txt
                accessibilityRole="header"
                color={tone.mark}
                style={[styles.sectionTitle, styles.sectionGap]}>
                {section.title}
              </Txt>
            ) : null
          }
          renderItem={({item}) => (
            <ItemRow
              item={item}
              kind={list.kind}
              tone={tone}
              today={today}
              onToggle={toggle}
              onEdit={setEditing}
            />
          )}
        />
        <AddBar
          keyboard={keyboard}
          list={list}
          tone={tone}
          onCatalog={() => setSheet('catalog')}
          onFinish={shopping && doneCount > 0 && !searching ? finish : null}
        />
      </View>

      {editing &&
        (shopping ? (
          <ItemSheet
            item={editing}
            onClose={() => setEditing(null)}
            onDelete={() => removeItem(editing)}
            onSave={saveItem}
          />
        ) : (
          <PlainItemSheet
            item={editing}
            list={list}
            today={today}
            onClose={() => setEditing(null)}
            onDelete={() => removeItem(editing)}
            onSave={saveItem}
          />
        ))}
      {sheet === 'catalog' && (
        <CatalogSheet list={list} onClose={() => setSheet(null)} />
      )}
      {sheet === 'sections' && (
        <SectionsSheet list={list} onClose={() => setSheet(null)} />
      )}
      {sheet === 'edit' && (
        <ListForm
          title="Listeyi düzenle"
          action="Kaydet"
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
            lists[0].id !== list.id && [
              'top',
              'Başa al',
              () => {
                dispatch(actions.moveToTop(list.id));
                notify(`${list.name} başa alındı`);
              },
            ],
            ['edit', 'Listeyi düzenle', () => setSheet('edit')],
            hasSections(list.kind) && [
              'sections',
              'Bölümleri düzenle',
              () => setSheet('sections'),
            ],
            doneCount > 0 && [
              'replay',
              'Tüm işaretleri kaldır',
              () => dispatch(actions.uncheckAll(list.id)),
            ],
            doneCount > 0 &&
              !shopping && ['check', 'Tamamlananları sil', removeDone],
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
  head: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingBottom: 22,
  },
  compactHead: {paddingBottom: 6},
  bar: {paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center'},
  about: {paddingHorizontal: 24, paddingTop: 4, gap: 8},
  title: {
    fontFamily: SEMIBOLD,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
  },
  totals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: 12,
  },
  search: {
    flex: 1,
    minHeight: 48,
    color: '#FFFFFF',
    fontFamily: MEDIUM,
    fontSize: 18,
  },
  list: {paddingTop: 6},
  sectionTitle: {fontFamily: SEMIBOLD, fontSize: 14, lineHeight: 20},
  sectionGap: {paddingTop: 12},
  doneHead: {
    minHeight: 44,
    paddingTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  item: {flexDirection: 'row', alignItems: 'stretch'},
  itemMain: {
    flex: 1,
    minHeight: 52,
    paddingVertical: 6,
    gap: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemDone: {minHeight: 46},
  itemName: {fontFamily: MEDIUM, fontSize: 19, lineHeight: 26},
  struck: {
    fontFamily: REGULAR,
    fontSize: 18,
    textDecorationLine: 'line-through',
  },
  below: {fontSize: 15, lineHeight: 21},
  box: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxFill: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  edit: {
    minWidth: 48,
    maxWidth: '50%',
    paddingLeft: 12,
    gap: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  right: {textAlign: 'right'},
  qty: {minWidth: 48, fontFamily: SEMIBOLD},
  late: {fontFamily: SEMIBOLD},
  finish: {alignSelf: 'center', marginBottom: 4},
  strip: {flexGrow: 0},
  options: {gap: 8, paddingHorizontal: 24, paddingVertical: 8},
  inputArea: {paddingHorizontal: 16},
  input: {
    minHeight: 60,
    paddingLeft: 24,
    paddingRight: 8,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputText: {flex: 1, minHeight: 56, fontFamily: MEDIUM, fontSize: 18},
  add: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ListScreen;
