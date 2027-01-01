import {
  KeyboardAvoidingView,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import React from 'react';
import {useDispatch} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import BuyList from '../components/BuyList';
import Header from '../components/Header';
import IconButton from '../components/IconButton';
import ProductList from '../components/ProductList';
import {toggleTheme} from '../redux/listSlice';
import {useTheme} from '../theme/theme';

const ToBuyList = () => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {width, height} = useWindowDimensions();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[
        styles.container,
        {
          backgroundColor: theme.container,
          paddingTop: insets.top,
          paddingLeft: insets.left + 5,
          paddingRight: insets.right + 5,
        },
      ]}>
      <StatusBar barStyle={theme.barStyle} />
      <Header title="Alınacaklar Listesi">
        <IconButton
          label="Temayı değiştir"
          source={theme.icons.theme}
          onPress={() => dispatch(toggleTheme())}
        />
      </Header>
      <View style={[styles.lists, width > height && styles.sideBySide]}>
        <View style={styles.buy}>
          <BuyList />
        </View>
        <View style={[styles.products, {paddingBottom: insets.bottom}]}>
          <ProductList />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  lists: {flex: 1},
  sideBySide: {flexDirection: 'row', columnGap: 5},
  buy: {flex: 5},
  products: {flex: 4},
});

export default ToBuyList;
