import AsyncStorage from '@react-native-async-storage/async-storage';
import {connectStorage, createStore} from '../src/store';
import {actions, HISTORY_LIMIT, newList, nextColor} from '../src/store/slice';

const flush = () => new Promise(resolve => setImmediate(resolve));
const open = async () => {
  const store = createStore();
  await connectStorage(store, e => {
    throw e;
  });
  return store;
};
const shop = store => store.getState().shop;
const withList = async () => {
  const store = await open();
  const list = newList('Market', 'leaf');
  store.dispatch(actions.createList(list));
  const items = () => shop(store).lists.find(l => l.id === list.id).items;
  return {store, id: list.id, items};
};

beforeEach(() => AsyncStorage.clear());
// Bekleyen yazmalar sonraki teste sızmasın.
afterEach(() => new Promise(resolve => setTimeout(resolve, 50)));

describe('1.x verisinin taşınması', () => {
  test('alınacaklar, adetler, kayıtlı ürünler ve tema korunur', async () => {
    const old = [
      ['product', '["SÜT","IŞIL IŞIL DETERJAN"]'],
      ['number', '[2,1]'],
      ['copyList', '["BAL","ELMA","SÜT"]'],
      ['theme', 'false'],
    ];
    await AsyncStorage.multiSet(old);
    const state = shop(await open());
    expect(state.lists).toHaveLength(1);
    expect(state.lists[0].items.map(i => [i.name, i.qty, i.done])).toEqual([
      ['Süt', 2, false],
      ['Işıl ışıl deterjan', 1, false],
    ]);
    expect(state.catalog.map(p => p.name)).toEqual([
      'Bal',
      'Elma',
      'Süt',
      'Işıl ışıl deterjan',
    ]);
    expect(state.themeMode).toBe('dark');
    expect(await AsyncStorage.multiGet(old.map(x => x[0]))).toEqual(old);
  });
  test('copyList yoksa list2 okunur', async () => {
    await AsyncStorage.setItem('list2', '[{"number":1,"product":"Bal"}]');
    expect(shop(await open()).catalog[0].name).toBe('Bal');
  });
  test('bozuk kayıtta çökmez', async () => {
    await AsyncStorage.multiSet([
      ['product', '["SÜT","ELMA",null]'],
      ['number', '[3]'],
      ['copyList', '{bozuk'],
    ]);
    expect(shop(await open()).lists[0].items.map(i => i.qty)).toEqual([3, 1]);
  });
  test('ilk kurulum boştur', async () => {
    expect(shop(await open())).toMatchObject({lists: [], catalog: []});
  });
});

test('okuma başarısızsa üzerine yazılmaz', async () => {
  await AsyncStorage.setItem('copyList', '["BAL"]');
  AsyncStorage.multiGet.mockRejectedValueOnce(new Error('disk'));
  const store = createStore();
  await expect(connectStorage(store)).rejects.toThrow('disk');
  store.dispatch(actions.setThemeMode('dark'));
  await flush();
  expect(await AsyncStorage.getItem('alisveris.v2')).toBe(null);
});

test('her şey yeniden açılışta aynı kalır', async () => {
  const {store, id, items} = await withList();
  store.dispatch(actions.addItems(id, '2 kg elma, süt', 5));
  store.dispatch(actions.toggleItem({listId: id, id: items()[1].id}));
  store.dispatch(
    actions.updateItem({listId: id, item: {...items()[0], price: 30.5}}),
  );
  store.dispatch(actions.finishShopping(id));
  await flush();
  expect(shop(await open())).toEqual(shop(store));
});

test('bozuk 2.0 kaydı onarılır', async () => {
  await AsyncStorage.setItem(
    'alisveris.v2',
    JSON.stringify({
      lists: [{id: 'a', color: 'yok', items: [{id: '1', name: 'Su', qty: -1}]}, 3],
      catalog: [{name: 'Su'}, {name: 'SU'}, null],
      history: 'x',
    }),
  );
  const state = shop(await open());
  expect(state.lists[0].items[0]).toMatchObject({qty: 1, unit: 'adet'});
  expect(state.catalog).toHaveLength(1);
  expect(state.history).toEqual([]);
});

test('aynı ürün birleşir, farklı birim ayrı kalır, alınmış ürün geri açılır', async () => {
  const {store, id, items} = await withList();
  store.dispatch(actions.addItems(id, '1 kg elma'));
  store.dispatch(actions.addItems(id, 'ELMA 0,5 kg'));
  expect(items()).toHaveLength(1);
  expect(items()[0].qty).toBe(1.5);
  store.dispatch(actions.addItems(id, '3 adet elma'));
  expect(items()).toHaveLength(2);
  store.dispatch(actions.toggleItem({listId: id, id: items()[0].id}));
  store.dispatch(actions.addItems(id, '2 kg elma'));
  expect(items()[0]).toMatchObject({done: false, qty: 2});
});

test('fiyat, birim ve kategori sonraki eklemede hatırlanır', async () => {
  const {store, id, items} = await withList();
  store.dispatch(actions.addItems(id, 'kıyma'));
  const item = {...items()[0], unit: 'kg', price: 600, category: 'frozen'};
  store.dispatch(actions.updateItem({listId: id, item}));
  store.dispatch(actions.removeItem({listId: id, id: item.id}));
  store.dispatch(actions.addItems(id, 'KIYMA'));
  expect(items()[0]).toMatchObject({unit: 'kg', price: 600, category: 'frozen'});
  store.dispatch(actions.addItems(id, '2 paket kıyma'));
  expect(items()[1].price).toBe(null);
});

test('alışverişi bitirince alınanlar geçmişe gider, geri alınabilir', async () => {
  const {store, id, items} = await withList();
  store.dispatch(actions.addItems(id, 'süt, ekmek'));
  store.dispatch(actions.finishShopping(id, 'bos'));
  expect(shop(store).history).toHaveLength(0);
  store.dispatch(actions.toggleItem({listId: id, id: items()[0].id}));
  store.dispatch(actions.finishShopping(id, 'h1'));
  expect(items().map(i => i.name)).toEqual(['Ekmek']);
  expect(shop(store).history[0].items.map(i => i.name)).toEqual(['Süt']);
  store.dispatch(actions.undoFinish('h1'));
  expect(items()).toHaveLength(2);
  expect(shop(store).history).toHaveLength(0);
});

test('geçmiş sınırı', async () => {
  const {store, id, items} = await withList();
  for (let i = 0; i < HISTORY_LIMIT + 2; i++) {
    store.dispatch(actions.addItems(id, 'süt'));
    store.dispatch(actions.toggleItem({listId: id, id: items()[0].id}));
    store.dispatch(actions.finishShopping(id, `h${i}`, i + 1));
  }
  expect(shop(store).history).toHaveLength(HISTORY_LIMIT);
  expect(shop(store).history[0].id).toBe(`h${HISTORY_LIMIT + 1}`);
});

test('liste kopyası bağımsızdır, silme geri alınır', async () => {
  const {store, id, items} = await withList();
  store.dispatch(actions.addItems(id, 'süt'));
  store.dispatch(actions.toggleItem({listId: id, id: items()[0].id}));
  const copy = newList('Kopya', 'sea', items());
  store.dispatch(actions.createList(copy));
  expect(copy.items[0]).toMatchObject({name: 'Süt', done: false});
  expect(copy.items[0].id).not.toBe(items()[0].id);
  const list = shop(store).lists[1];
  store.dispatch(actions.removeList(id));
  store.dispatch(actions.restoreList({list, index: 1}));
  expect(shop(store).lists.map(l => l.name)).toEqual(['Kopya', 'Market']);
  expect(nextColor(shop(store).lists)).toBe('tomato');
});
