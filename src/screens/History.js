import React, {useState} from 'react';
import {FlatList, Pressable, StyleSheet, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {actions, newList} from '../store/slice';
import {formatDate} from '../logic/lists';
import {formatMoney, formatQty, sumItems} from '../logic/quantity';
import {Empty, Header, IconButton, Link, Txt} from '../ui/kit';
import {toneOf, useTheme} from '../ui/theme';
import {page} from './page';

const History = ({go, notify}) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const history = useSelector(state => state.shop.history);
  const [openId, setOpenId] = useState(null);

  const reuse = entry => {
    const list = newList(entry.name, entry.color, entry.items);
    dispatch(actions.createList(list));
    go({name: 'list', id: list.id});
  };
  const remove = (entry, index) => {
    dispatch(actions.removeHistory(entry.id));
    notify('Kayıt silindi', 'Geri al', () =>
      dispatch(actions.restoreHistory({entry, index})),
    );
  };

  return (
    <View
      style={[
        page.fill,
        {paddingLeft: insets.left, paddingRight: insets.right},
      ]}>
      <Header
        title="Geçmiş"
        left={
          <IconButton
            name="back"
            weight={2}
            label="Listelerime dön"
            onPress={() => go({name: 'home'})}
          />
        }
      />
      <FlatList
        data={history}
        keyExtractor={entry => entry.id}
        contentContainerStyle={[
          page.content,
          {paddingBottom: insets.bottom + 72},
        ]}
        ListEmptyComponent={
          <Empty icon="history" title="Biten alışveriş yok" />
        }
        renderItem={({item: entry, index}) => {
          const open = entry.id === openId;
          const total = sumItems(entry.items);
          const info = [
            formatDate(entry.finishedAt),
            `${entry.items.length} ürün`,
            total > 0 && formatMoney(total),
          ]
            .filter(Boolean)
            .join(' · ');
          return (
            <View>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{expanded: open}}
                accessibilityLabel={`${entry.name}, ${info}`}
                android_ripple={{color: theme.field}}
                onPress={() => setOpenId(open ? null : entry.id)}
                style={styles.head}>
                <View
                  style={[
                    styles.dot,
                    {backgroundColor: toneOf(entry.color, theme).mark},
                  ]}
                />
                <View style={page.fill}>
                  <Txt kind="strong">{entry.name}</Txt>
                  <Txt kind="small" color={theme.muted}>
                    {info}
                  </Txt>
                </View>
              </Pressable>
              {open && (
                <View style={styles.body}>
                  <Txt color={theme.muted}>
                    {entry.items
                      .map(i => `${i.name} (${formatQty(i.qty, i.unit)})`)
                      .join(', ')}
                  </Txt>
                  <View style={styles.actions}>
                    <Link
                      style={styles.reuse}
                      label="Yeniden liste yap"
                      onPress={() => reuse(entry)}
                    />
                    <IconButton
                      name="trash"
                      label={`${entry.name} kaydını sil`}
                      color={theme.muted}
                      onPress={() => remove(entry, index)}
                    />
                  </View>
                </View>
              )}
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  dot: {width: 12, height: 12, borderRadius: 6},
  reuse: {paddingLeft: 0},
  head: {
    minHeight: 76,
    marginHorizontal: -24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    gap: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  body: {paddingLeft: 26, paddingBottom: 12, gap: 4},
  actions: {
    marginRight: -12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

export default History;
