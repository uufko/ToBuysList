import {
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {addProduct, normalizeProduct} from '../redux/listSlice';
import {FONT, useTheme} from '../theme/theme';

const ProductInput = () => {
  const dispatch = useDispatch();
  const catalog = useSelector(state => state.list.catalog);
  const theme = useTheme();
  const [text, setText] = useState('');

  const submit = () => {
    const name = normalizeProduct(text);
    if (!name) {
      return;
    }
    if (catalog.includes(name)) {
      ToastAndroid.show(`${name} zaten eklenmiş`, ToastAndroid.LONG);
      return;
    }
    dispatch(addProduct(name));
    setText('');
  };

  return (
    <View style={styles.container}>
      <TextInput
        accessibilityLabel="Ürün adı"
        autoFocus
        maxLength={20}
        onChangeText={setText}
        onSubmitEditing={submit}
        submitBehavior="submit"
        returnKeyType="done"
        value={text}
        placeholder="Ürün giriniz"
        placeholderTextColor={theme.placeholder}
        style={[styles.input, {backgroundColor: theme.view, color: theme.font}]}
      />
      <TouchableOpacity
        accessibilityRole="button"
        onPress={submit}
        style={[styles.button, {backgroundColor: theme.font}]}>
        <Text style={[styles.buttonText, {color: theme.view}]}>Ekle</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flexDirection: 'row', marginVertical: 2, marginHorizontal: 10},
  input: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 15,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
    fontFamily: FONT,
    fontSize: 18,
  },
  button: {
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
  },
  buttonText: {fontFamily: FONT, fontSize: 18},
});

export default ProductInput;
