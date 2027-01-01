import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {decreaseItem} from '../redux/listSlice';
import {FONT, useTheme} from '../theme/theme';

const BuyList = () => {
  const dispatch = useDispatch();
  const items = useSelector(state => state.list.items);
  const theme = useTheme();
  return (
    <FlatList
      style={styles.list}
      data={items}
      numColumns={3}
      keyExtractor={item => item.name}
      ListEmptyComponent={
        <Text style={[styles.empty, {color: theme.font}]}>
          Alınacak ürün yok. Eklemek için aşağıdaki listeden ürüne dokun.
        </Text>
      }
      renderItem={({item}) => (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`${item.name}, ${item.count} adet`}
          accessibilityHint="Bir adet azaltır"
          onPress={() => dispatch(decreaseItem(item.name))}
          style={[styles.item, {backgroundColor: theme.view}]}>
          <View style={[styles.count, {backgroundColor: theme.font}]}>
            <Text style={[styles.countText, {color: theme.view}]}>
              {item.count}
            </Text>
          </View>
          <Text numberOfLines={2} style={[styles.name, {color: theme.font}]}>
            {item.name}
          </Text>
        </TouchableOpacity>
      )}
    />
  );
};

const styles = StyleSheet.create({
  list: {flex: 1, marginVertical: 2},
  item: {
    flex: 1,
    maxWidth: '32%',
    minHeight: 56,
    flexDirection: 'row',
    borderRadius: 10,
    marginVertical: 2,
    marginHorizontal: '0.66%',
    overflow: 'hidden',
  },
  count: {
    minWidth: 24,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {fontFamily: FONT, fontSize: 22},
  name: {
    flex: 1,
    alignSelf: 'center',
    paddingHorizontal: 5,
    fontFamily: FONT,
    fontSize: 16,
  },
  empty: {fontFamily: FONT, fontSize: 18, textAlign: 'center', margin: 24},
});

export default BuyList;
