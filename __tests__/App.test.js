import React from 'react';
import {TextInput, ToastAndroid} from 'react-native';
import renderer, {act} from 'react-test-renderer';
import App from '../App';

let tree;
const has = label =>
  tree.root.findAll(n => n.props.accessibilityLabel === label).length > 0;
const press = label =>
  act(async () => {
    tree.root
      .findAll(
        n =>
          typeof n.props.onPress === 'function' &&
          (n.props.accessibilityLabel === label || n.props.label === label),
      )[0]
      .props.onPress();
  });
const add = async text => {
  const input = () => tree.root.findByType(TextInput).props;
  await act(async () => input().onChangeText(text));
  await act(async () => input().onSubmitEditing());
};

test('ürün ekleme, alınacaklara taşıma, azaltma ve silme', async () => {
  const toast = jest.spyOn(ToastAndroid, 'show').mockImplementation(() => {});
  await act(async () => {
    tree = renderer.create(<App />);
  });
  await press('Yeni ürün ekle');
  await add('süt');
  expect(has('SÜT')).toBe(true);
  await add('Süt');
  expect(toast).toHaveBeenCalledWith('SÜT zaten eklenmiş', ToastAndroid.LONG);

  await press('SÜT');
  await press('SÜT');
  expect(has('SÜT, 2 adet')).toBe(true);
  await press('SÜT, 2 adet');
  expect(has('SÜT, 1 adet')).toBe(true);

  await press('Ürün sil');
  await press('SÜT ürününü sil');
  expect(has('SÜT')).toBe(false);
  expect(has('SÜT, 1 adet')).toBe(true);
  await press('Temayı değiştir');
  await act(async () => tree.unmount());
});
