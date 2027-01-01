import React, {useState} from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {actions, newList, nextColor} from '../store/slice';
import {detailOf, openItems} from '../logic/lists';
import {
  Button,
  Empty,
  Header,
  IconButton,
  Segmented,
  Sheet,
  Txt,
} from '../ui/kit';
import {BOLD, MEDIUM, SEMIBOLD, toneOf, useTheme} from '../ui/theme';
import {useToday} from '../ui/useToday';
import ListForm from './ListForm';
import {page} from './page';

const MODES = [
  ['system', 'Sistem'],
  ['light', 'Açık'],
  ['dark', 'Koyu'],
];

const statusOf = list => {
  const open = list.items.filter(item => !item.done).length;
  return !list.items.length
    ? 'Henüz madde yok'
    : open
    ? `${open} kaldı`
    : 'Tamamlandı';
};

// İlk liste: ilk üç açık madde buradan işaretlenir, kalanına dokununca açılır.
const TopList = ({list, today, stacked, onPress, onToggle}) => {
  const theme = useTheme();
  const tone = toneOf(list.color, theme);
  const status = statusOf(list);
  return (
    <View style={[styles.card, {backgroundColor: tone.solid}]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${list.name}, ${status}`}
        android_ripple={{color: 'rgba(255,255,255,0.16)'}}
        onPress={onPress}
        style={StyleSheet.absoluteFill}
      />
      <View
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
        style={styles.cardHead}>
        <Txt color="#FFFFFF" style={styles.cardName}>
          {list.name}
        </Txt>
        <Txt kind="small" color={tone.pale}>
          {status}
        </Txt>
      </View>
      <View pointerEvents="box-none" style={styles.cardItems}>
        {openItems(list)
          .slice(0, 3)
          .map(item => {
            const {right, late} = detailOf(item, list.kind, today);
            return (
              <View
                key={item.id}
                pointerEvents="box-none"
                style={styles.cardItem}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{checked: false}}
                  accessibilityLabel={
                    right ? `${item.name}, ${right}` : item.name
                  }
                  onPress={() => onToggle(item)}
                  style={styles.cardCheck}>
                  <View style={[styles.cardRing, {borderColor: tone.ring}]} />
                </Pressable>
                <View
                  pointerEvents="none"
                  importantForAccessibility="no-hide-descendants"
                  style={[styles.cardText, stacked && styles.stacked]}>
                  <Txt
                    color="#FFFFFF"
                    style={[
                      styles.cardItemName,
                      stacked && styles.stackedName,
                    ]}>
                    {item.name}
                  </Txt>
                  {right !== '' && right !== '1' && (
                    <Txt
                      color={late ? '#FFFFFF' : tone.pale}
                      style={[styles.cardInfo, late && styles.late]}>
                      {right}
                    </Txt>
                  )}
                </View>
              </View>
            );
          })}
      </View>
    </View>
  );
};

const ListCard = ({list, onPress}) => {
  const theme = useTheme();
  const tone = toneOf(list.color, theme);
  const status = statusOf(list);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${list.name}, ${status}`}
      onPress={onPress}
      style={[styles.small, {backgroundColor: tone.soft}]}>
      <Txt kind="heading" accessibilityRole={undefined} color={tone.onSoft}>
        {list.name}
      </Txt>
      <Txt kind="small" color={tone.onSoft}>
        {status}
      </Txt>
    </Pressable>
  );
};

const Home = ({go, notify}) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {width, fontScale} = useWindowDimensions();
  const dispatch = useDispatch();
  const today = useToday();
  const {lists, themeMode} = useSelector(state => state.shop);
  const [creating, setCreating] = useState(false);
  const [settings, setSettings] = useState(false);
  const [top, ...others] = lists;
  const open = list => go({name: 'list', id: list.id});
  // Dar ekranda ya da büyük yazıda tek sütun.
  const columns = width < 340 || fontScale > 1.25 ? 1 : 2;
  const rows = Array.from(
    {length: Math.ceil(others.length / columns)},
    (_, i) => others.slice(i * columns, (i + 1) * columns),
  );

  const toggle = item => {
    const payload = {listId: top.id, id: item.id};
    dispatch(actions.toggleItem(payload));
    notify(
      `${item.name} ${top.kind === 'shopping' ? 'alındı' : 'tamamlandı'}`,
      'Geri al',
      () => dispatch(actions.toggleItem(payload)),
    );
  };

  return (
    <View
      style={[
        page.fill,
        {paddingLeft: insets.left, paddingRight: insets.right},
      ]}>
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
      <ScrollView style={page.fill} contentContainerStyle={styles.content}>
        {top ? (
          <TopList
            list={top}
            today={today}
            stacked={columns === 1}
            onPress={() => open(top)}
            onToggle={toggle}
          />
        ) : (
          <Empty
            title="İlk listeni oluştur"
            text="Yapılacaklar, alışveriş, yolculuk ya da aklına gelen her şey."
          />
        )}
        {rows.map(row => (
          <View key={row[0].id} style={styles.cards}>
            {row.map(list => (
              <ListCard key={list.id} list={list} onPress={() => open(list)} />
            ))}
            {row.length < columns && <View style={styles.blank} />}
          </View>
        ))}
      </ScrollView>
      <View
        style={[
          styles.bottom,
          {paddingBottom: Math.max(insets.bottom + 12, 36)},
        ]}>
        <Button label="Yeni liste" onPress={() => setCreating(true)} />
      </View>
      {creating && (
        <ListForm
          title="Yeni liste"
          action="Listeyi oluştur"
          initial={{name: '', color: nextColor(lists), kind: 'simple'}}
          onClose={() => setCreating(false)}
          onSave={({name, color, kind}) => {
            const list = newList(name, color, [], {kind});
            dispatch(actions.createList(list));
            setCreating(false);
            open(list);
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
          <Txt kind="small" style={styles.note} color={theme.muted}>
            Listelerin bu telefonda saklanır, uygulama internete bağlanmaz.
            Google yedeklemen açıksa yeni telefonuna da taşınır.
          </Txt>
        </Sheet>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 24,
    gap: 12,
  },
  card: {
    borderRadius: 28,
    overflow: 'hidden',
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 16,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardName: {
    flex: 1,
    fontFamily: SEMIBOLD,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.56,
  },
  cardItems: {paddingTop: 10},
  cardItem: {
    minHeight: 48,
    gap: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardCheck: {
    width: 44,
    height: 44,
    marginLeft: -9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardRing: {width: 26, height: 26, borderRadius: 13, borderWidth: 2},
  cardText: {
    flex: 1,
    gap: 12,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardItemName: {flex: 1, fontFamily: MEDIUM, fontSize: 18, lineHeight: 24},
  // Büyük yazıda tarih adın altına iner, kelimeler bölünmez.
  stacked: {flexDirection: 'column', alignItems: 'flex-start', gap: 0},
  stackedName: {flex: 0},
  cardInfo: {fontSize: 15, lineHeight: 21},
  late: {fontFamily: BOLD},
  cards: {flexDirection: 'row', gap: 12},
  small: {
    flex: 1,
    minHeight: 150,
    borderRadius: 28,
    padding: 20,
    gap: 12,
    justifyContent: 'space-between',
  },
  // Kartın yatay boşluğuyla aynı; tek kalan kart da yarım genişlikte durur.
  blank: {flex: 1, paddingHorizontal: 20},
  bottom: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  note: {marginVertical: 8},
});

export default Home;
