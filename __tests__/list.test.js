import AsyncStorage from '@react-native-async-storage/async-storage';
import * as L from '../src/redux/listSlice';
import {connectStorage, createStore} from '../src/redux/store';

const open = async () => {
  const store = createStore();
  await connectStorage(store, e => {
    throw e;
  });
  return store;
};
const flush = () => new Promise(resolve => setImmediate(resolve));
const list = store => store.getState().list;

beforeEach(() => AsyncStorage.clear());

test('1.6.3 sürümünün kayıtlarını aynen okur', async () => {
  await AsyncStorage.multiSet([
    ['product', '["SÜT","ELMA"]'],
    ['number', '[2,1]'],
    ['copyList', '["BAL","ELMA","SÜT"]'],
    ['list2', '[{"number":1,"product":"SÜT"}]'],
    ['theme', 'false'],
  ]);
  expect(list(await open())).toMatchObject({
    items: [
      {name: 'SÜT', count: 2},
      {name: 'ELMA', count: 1},
    ],
    catalog: ['BAL', 'ELMA', 'SÜT'],
    lightTheme: false,
  });
});

test('ilk açılış boş liste ve açık temadır', async () => {
  expect(list(await open())).toMatchObject({
    items: [],
    catalog: [],
    lightTheme: true,
  });
});

test('copyList yoksa eski list2 kaydını kullanır', async () => {
  await AsyncStorage.setItem('list2', '[{"number":1,"product":"Bal"}]');
  expect(list(await open()).catalog).toEqual(['Bal']);
});

test('bozuk veya uyumsuz kayıtta çökmez', async () => {
  await AsyncStorage.multiSet([
    ['product', '["SÜT","ELMA",null]'],
    ['number', '[3]'],
    ['copyList', '{bozuk'],
  ]);
  expect(list(await open()).items).toEqual([
    {name: 'SÜT', count: 3},
    {name: 'ELMA', count: 1},
  ]);
});

test('okuma başarısızsa eski kayıtların üzerine yazmaz', async () => {
  await AsyncStorage.setItem('copyList', '["BAL"]');
  AsyncStorage.multiGet.mockRejectedValueOnce(new Error('disk'));
  const store = createStore();
  await expect(connectStorage(store)).rejects.toThrow('disk');
  store.dispatch(L.addProduct('elma'));
  await flush();
  expect(await AsyncStorage.getItem('copyList')).toBe('["BAL"]');
});

test('değişiklikler yeniden açılışta korunur', async () => {
  const store = await open();
  ['süt', 'elma', 'bal'].forEach(p => store.dispatch(L.addProduct(p)));
  store.dispatch(L.removeProduct('BAL'));
  store.dispatch(L.increaseItem('SÜT'));
  store.dispatch(L.increaseItem('SÜT'));
  store.dispatch(L.toggleTheme());
  await flush();
  expect(list(await open())).toEqual(list(store));
  expect(list(store).catalog).toEqual(['ELMA', 'SÜT']);
});

test('adet sıfıra inince ürün alınacaklardan çıkar', async () => {
  const store = await open();
  store.dispatch(L.increaseItem('SÜT'));
  store.dispatch(L.decreaseItem('SÜT'));
  store.dispatch(L.decreaseItem('SÜT'));
  expect(list(store).items).toEqual([]);
});

test('boş ve tekrar eden ürün eklenmez, Türkçe sıralanır', async () => {
  const store = await open();
  ['şeker', 'simit', '  ', 'SİMİT', ' çilek ', 'zeytin', 'cips'].forEach(p =>
    store.dispatch(L.addProduct(p)),
  );
  expect(list(store).catalog).toEqual([
    'CİPS',
    'ÇİLEK',
    'SİMİT',
    'ŞEKER',
    'ZEYTİN',
  ]);
});
