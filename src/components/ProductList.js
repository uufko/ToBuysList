import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import Header from './Header';
import IconButton from './IconButton';
import ProductInput from './ProductInput';
import {increaseItem, removeProduct} from '../redux/listSlice';
import {FONT, useTheme} from '../theme/theme';

const ProductList = () => {
  const dispatch = useDispatch();
  const catalog = useSelector(state => state.list.catalog);
  const theme = useTheme();
  const [deleting, setDeleting] = useState(false);
  const [adding, setAdding] = useState(false);

  return (
    <View style={styles.container}>
      <Header title="Listem">
        <IconButton
          label={deleting ? 'Silmeyi bitir' : 'Ürün sil'}
          source={theme.icons.edit}
          onPress={() => setDeleting(!deleting)}
        />
        <IconButton
          label={adding ? 'Eklemeyi kapat' : 'Yeni ürün ekle'}
          source={adding ? theme.icons.addCancel : theme.icons.add}
          onPress={() => setAdding(!adding)}
        />
      </Header>
      {adding && <ProductInput />}
      <FlatList
        style={styles.list}
        data={catalog}
        keyExtractor={name => name}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={[styles.empty, {color: theme.font}]}>
            Listen boş. Yukarıdaki artı düğmesiyle ürün ekle.
          </Text>
        }
        renderItem={({item}) => (
          <View style={[styles.item, {backgroundColor: theme.view}]}>
            <View style={[styles.stripe, {backgroundColor: theme.font}]} />
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={item}
              accessibilityHint="Alınacaklara ekler"
              onPress={() => dispatch(increaseItem(item))}
              style={styles.nameButton}>
              <Text
                numberOfLines={1}
                style={[styles.name, {color: theme.font}]}>
                {item}
              </Text>
            </TouchableOpacity>
            {deleting && (
              <IconButton
                label={`${item} ürününü sil`}
                source={theme.icons.remove}
                onPress={() => dispatch(removeProduct(item))}
              />
            )}
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  list: {flex: 1},
  item: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    marginVertical: 2,
    marginHorizontal: 5,
    overflow: 'hidden',
  },
  stripe: {width: 16, alignSelf: 'stretch'},
  nameButton: {flex: 1, minHeight: 48, justifyContent: 'center'},
  name: {fontFamily: FONT, fontSize: 20, paddingLeft: 10},
  empty: {fontFamily: FONT, fontSize: 18, textAlign: 'center', margin: 24},
});

export default ProductList;
