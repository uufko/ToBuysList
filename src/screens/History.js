import React, {useState} from 'react';
import {FlatList, Pressable, StyleSheet, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {actions, newList} from '../store/slice';
import {formatDate} from '../logic/lists';
import {formatMoney, formatQty, sumItems} from '../logic/quantity';
import {Button, Empty, Icon, IconButton, Txt} from '../ui/kit';
import {toneBase, useTheme} from '../ui/theme';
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
    <View style={[page.fill, {paddingTop: insets.top}]}>
      <View style={page.bar}>
        <IconButton
          name="back"
          label="Listelerime dön"
          onPress={() => go({name: 'home'})}
        />
        <Txt kind="title" style={page.fill}>
          Geçmiş
        </Txt>
      </View>
      <FlatList
        data={history}
        keyExtractor={entry => entry.id}
        contentContainerStyle={[
          page.content,
          {paddingBottom: insets.bottom + 72},
        ]}
        ListEmptyComponent={
          <Empty
            icon="history"
            title="Biten alışveriş yok"
            text="Bir listede “Alışverişi bitir” dediğinde aldıkların burada görünür."
          />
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
            <View style={[styles.card, {backgroundColor: theme.card}]}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{expanded: open}}
                accessibilityLabel={`${entry.name}, ${info}`}
                android_ripple={{color: theme.line}}
                onPress={() => setOpenId(open ? null : entry.id)}
                style={styles.head}>
                <View
                  style={[
                    styles.dot,
                    {backgroundColor: toneBase(entry.color)},
                  ]}
                />
                <View style={page.fill}>
                  <Txt kind="strong">{entry.name}</Txt>
                  <Txt kind="small">{info}</Txt>
                </View>
                <Icon name={open ? 'down' : 'chevron'} color={theme.muted} />
              </Pressable>
              {open && (
                <View style={styles.body}>
                  <Txt>
                    {entry.items
                      .map(i => `${i.name} (${formatQty(i.qty, i.unit)})`)
                      .join(', ')}
                  </Txt>
                  <View style={page.row}>
                    <Button
                      icon="replay"
                      label="Yeniden liste yap"
                      onPress={() => reuse(entry)}
                      style={page.fill}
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
  card: {borderRadius: 14, overflow: 'hidden'},
  head: {
    minHeight: 72,
    padding: 14,
    gap: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {width: 12, height: 40, borderRadius: 6},
  body: {padding: 14, paddingTop: 0, gap: 12},
});

export default History;
