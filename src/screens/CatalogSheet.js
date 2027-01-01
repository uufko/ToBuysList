import React, {useMemo, useState} from 'react';
import {FlatList, Pressable, StyleSheet, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {actions} from '../store/slice';
import {sortCatalog} from '../logic/lists';
import {formatQty} from '../logic/quantity';
import {fold, keyOf} from '../logic/text';
import {Chip, Empty, Field, Icon, IconButton, Sheet, Txt} from '../ui/kit';
import {useTheme} from '../ui/theme';
import {page} from './page';

const ORDERS = [
  ['frequent', 'Sık alınan'],
  ['recent', 'Son eklenen'],
  ['name', 'A’dan Z’ye'],
];

// Daha önce eklenen ürünler; dokununca listeye girer, ikinci dokunuş artırır.
const CatalogSheet = ({list, onClose}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const catalog = useSelector(state => state.shop.catalog);
  const used = catalog.some(x => x.count > 0);
  const [order, setOrder] = useState(used ? 'frequent' : 'name');
  const [query, setQuery] = useState('');
  const [deleted, setDeleted] = useState(null);
  const rows = useMemo(() => {
    const text = fold(query.trim());
    return sortCatalog(catalog, query ? 'name' : order).filter(x =>
      fold(x.name).includes(text),
    );
  }, [catalog, order, query]);
  const onList = new Map(
    list.items.filter(i => !i.done).map(i => [keyOf(i.name), i]),
  );

  return (
    <Sheet title="Ürünlerim" onClose={onClose} scroll={false}>
      <View style={styles.head}>
        <Field
          value={query}
          onChangeText={setQuery}
          placeholder="Ürün ara"
          accessibilityLabel="Ürün ara"
        />
        {used && !query && (
          <View style={page.wrap}>
            {ORDERS.map(([key, label]) => (
              <Chip
                key={key}
                label={label}
                selected={key === order}
                onPress={() => setOrder(key)}
              />
            ))}
          </View>
        )}
        {deleted && (
          <Chip
            icon="replay"
            label={`${deleted.name} silindi, geri al`}
            onPress={() => {
              dispatch(actions.restoreProduct(deleted));
              setDeleted(null);
            }}
          />
        )}
      </View>
      <FlatList
        data={rows}
        style={page.fill}
        keyExtractor={x => x.name}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Empty
            icon="catalog"
            title={query ? 'Bu adla ürün yok' : 'Ürünlerin burada birikir'}
            text={
              query
                ? undefined
                : 'Listeye eklediğin her ürün buraya da kaydolur.'
            }
          />
        }
        renderItem={({item}) => {
          const current = onList.get(keyOf(item.name));
          return (
            <View style={styles.row}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.name}${
                  current
                    ? `, listede ${formatQty(current.qty, current.unit)}`
                    : ''
                }`}
                accessibilityHint="Listeye ekler"
                android_ripple={{color: theme.line}}
                onPress={() => dispatch(actions.addItems(list.id, item.name))}
                style={styles.product}>
                <Icon
                  name={item.category}
                  color={current ? theme.accent : theme.muted}
                />
                <Txt style={page.fill}>{item.name}</Txt>
                {current ? (
                  <Txt kind="label" color={theme.accent}>
                    {formatQty(current.qty, current.unit)}
                  </Txt>
                ) : (
                  <Icon name="plus" size={20} color={theme.muted} />
                )}
              </Pressable>
              <IconButton
                name="trash"
                label={`${item.name} ürününü ürünlerimden sil`}
                color={theme.muted}
                onPress={() => {
                  dispatch(actions.removeProduct(item.name));
                  setDeleted(item);
                }}
              />
            </View>
          );
        }}
      />
    </Sheet>
  );
};

const styles = StyleSheet.create({
  head: {paddingHorizontal: 20, paddingVertical: 8, gap: 10},
  row: {flexDirection: 'row', alignItems: 'center', paddingRight: 8},
  product: {
    flex: 1,
    minHeight: 54,
    paddingLeft: 20,
    paddingRight: 8,
    gap: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default CatalogSheet;
