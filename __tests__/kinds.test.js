import AsyncStorage from '@react-native-async-storage/async-storage';
import {connectStorage, createStore} from '../src/store';
import {actions, newList} from '../src/store/slice';
import {groupList, openItems, detailOf, shareText} from '../src/logic/lists';
import {
  addDays,
  formatDue,
  isDay,
  monthWeeks,
  shiftMonth,
  weekend,
} from '../src/logic/dates';

const flush = () => new Promise(resolve => setImmediate(resolve));
const open = async () => {
  const store = createStore();
  await connectStorage(store, e => {
    throw e;
  });
  return store;
};
const shop = store => store.getState().shop;
const withList = async kind => {
  const store = await open();
  const created = newList('Deneme', 'sea', [], {kind});
  store.dispatch(actions.createList(created));
  const list = () => shop(store).lists.find(l => l.id === created.id);
  const edit = (index, changes) =>
    store.dispatch(
      actions.updateItem({
        listId: created.id,
        item: {...list().items[index], ...changes},
      }),
    );
  return {store, id: created.id, list, edit};
};

beforeEach(() => AsyncStorage.clear());
afterEach(() => new Promise(resolve => setTimeout(resolve, 50)));

test('türü olmayan eski kayıt alışveriş olarak, eksiksiz açılır', async () => {
  const item = {
    id: 'i1',
    name: 'Peynir',
    qty: 500,
    unit: 'g',
    price: 320,
    category: 'dairy',
    done: true,
  };
  const old = {
    themeMode: 'dark',
    lists: [{id: 'a', name: 'Pazar', color: 'leaf', items: [item]}],
    catalog: [
      {
        name: 'Peynir',
        count: 3,
        lastAt: 9,
        category: 'dairy',
        unit: 'g',
        price: 320,
      },
    ],
    history: [
      {
        id: 'h',
        listId: 'a',
        name: 'Pazar',
        color: 'leaf',
        finishedAt: 7,
        items: [item],
      },
    ],
  };
  await AsyncStorage.setItem('alisveris.v2', JSON.stringify(old));
  const state = shop(await open());
  expect(state).toMatchObject(old);
  expect(state.lists[0]).toMatchObject({kind: 'shopping', sections: []});
  expect(state.history[0].kind).toBe('shopping');
});

test('1.x kaydı alışveriş listesi olur', async () => {
  await AsyncStorage.multiSet([
    ['product', '["SÜT"]'],
    ['number', '[2]'],
  ]);
  const [list] = shop(await open()).lists;
  expect(list.kind).toBe('shopping');
  expect(list.items[0]).toMatchObject({name: 'Süt', qty: 2, due: null});
});

test('yeni alanlar yeniden açılışta aynı kalır, bozukları onarılır', async () => {
  const {store, id, edit} = await withList('trip');
  store.dispatch(actions.addItems(id, 'pasaport', 1, 'belgeler'));
  edit(0, {note: 'çekmecede', due: '2027-02-28'});
  await flush();
  expect(shop(await open())).toEqual(shop(store));

  await AsyncStorage.setItem(
    'alisveris.v2',
    JSON.stringify({
      lists: [
        {
          id: 'a',
          kind: 'uçak',
          sections: [{id: 's', name: 'Bir'}, {id: 's', name: 'İki'}, null, {}],
          items: [
            {id: '1', name: 'X', note: 5, due: '2027-02-30', sectionId: 4},
          ],
        },
      ],
    }),
  );
  const [list] = shop(await open()).lists;
  expect(list.kind).toBe('shopping');
  expect(list.sections).toEqual([{id: 's', name: 'Bir'}]);
  expect(list.items[0]).toMatchObject({note: '', due: null, sectionId: null});
});

test.each(['simple', 'todo', 'trip'])(
  '%s türünde miktar ayrıştırılmaz, katalog değişmez',
  async kind => {
    const {store, id, list, edit} = await withList(kind);
    store.dispatch(actions.addItems(id, '3 film izle'));
    store.dispatch(actions.addItems(id, 'süt, 2 kg elma'));
    store.dispatch(actions.addItems(id, '3 film izle'));
    expect(list().items.map(i => [i.name, i.qty])).toEqual([
      ['3 film izle', 1],
      ['Süt, 2 kg elma', 1],
      ['3 film izle', 1],
    ]);
    edit(0, {name: '4 film izle'});
    store.dispatch(actions.toggleItem({listId: id, id: list().items[0].id}));
    store.dispatch(actions.finishShopping(id));
    expect(list().items).toHaveLength(3);
    expect(shop(store).catalog).toEqual([]);
    expect(shop(store).history).toEqual([]);
  },
);

test('tür değişip geri dönünce hiçbir bilgi kaybolmaz', async () => {
  const {store, id, list, edit} = await withList('shopping');
  store.dispatch(actions.addItems(id, '2 kg elma'));
  edit(0, {price: 30});
  const before = list().items;
  const change = kind => store.dispatch(actions.updateList({id, kind}));
  change('trip');
  expect(list().sections.map(s => s.name)).toEqual([
    'Belgeler',
    'Çanta',
    'Evden çıkmadan',
  ]);
  edit(0, {note: 'yeşil', due: '2027-01-05', sectionId: 'canta'});
  change('todo');
  change('simple');
  change('shopping');
  expect(list().items).toEqual([
    {...before[0], note: 'yeşil', due: '2027-01-05', sectionId: 'canta'},
  ]);
  change('trip');
  expect(groupList(list()).sections[1].data[0].name).toBe('Elma');
});

test('yapılacaklar tarihe göre dizilir, tarihsizler sonda kalır', async () => {
  const {store, id, list, edit} = await withList('todo');
  ['a', 'b', 'c', 'd', 'e'].forEach(x =>
    store.dispatch(actions.addItems(id, x)),
  );
  edit(1, {due: '2027-01-09'});
  edit(3, {due: '2026-12-30'});
  edit(4, {due: '2027-01-09'});
  expect(openItems(list()).map(i => i.name)).toEqual(['D', 'B', 'E', 'A', 'C']);
});

test('silinen bölümün maddesi bölümsüz görünür, geri alınca yerine döner', async () => {
  const {store, id, list} = await withList('trip');
  store.dispatch(actions.addItems(id, 'mayo', 1, 'canta'));
  const section = list().sections[1];
  store.dispatch(actions.removeSection({listId: id, id: 'canta'}));
  expect(groupList(list()).sections[0]).toMatchObject({title: null});
  expect(openItems(list())).toHaveLength(1);
  store.dispatch(actions.restoreSection({listId: id, section, index: 1}));
  expect(groupList(list()).sections[1].data[0].name).toBe('Mayo');
  store.dispatch(actions.addSection(id, 'Yolda'));
  const added = list().sections[3];
  store.dispatch(
    actions.renameSection({listId: id, id: added.id, name: 'Uçakta'}),
  );
  expect(list().sections[3].name).toBe('Uçakta');
});

test('tamamlananlar silinir ve aynı sırayla geri gelir', async () => {
  const {store, id, list} = await withList('simple');
  ['a', 'b', 'c', 'd'].forEach(x => store.dispatch(actions.addItems(id, x)));
  [0, 2].forEach(i =>
    store.dispatch(actions.toggleItem({listId: id, id: list().items[i].id})),
  );
  const before = list().items;
  const rows = before
    .map((item, index) => ({item, index}))
    .filter(({item}) => item.done);
  store.dispatch(actions.removeDone(id));
  expect(list().items.map(i => i.name)).toEqual(['B', 'D']);
  store.dispatch(actions.restoreItems({listId: id, rows}));
  expect(list().items).toEqual(before);
});

test('başa al ve kopya', async () => {
  const {store, id, list} = await withList('trip');
  store.dispatch(actions.createList(newList('Öteki', 'leaf')));
  store.dispatch(actions.moveToTop(id));
  expect(shop(store).lists.map(l => l.name)).toEqual(['Deneme', 'Öteki']);
  store.dispatch(actions.removeSection({listId: id, id: 'belgeler'}));
  store.dispatch(actions.addItems(id, 'mayo', 1, 'canta'));
  const copy = newList('Kopya', 'sea', list().items, list());
  expect(copy.sections).toEqual(list().sections);
  expect(copy.items[0]).toMatchObject({sectionId: 'canta', done: false});
});

test('tarih hesapları', () => {
  // 1 Ocak 2027 cuma
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(weekend('2027-01-01')).toBe('2027-01-02');
  expect(weekend('2027-01-02')).toBe('2027-01-09');
  expect(weekend('2027-01-03')).toBe('2027-01-09');
  expect(
    ['2027-01-01', '2027-01-02', '2026-12-31', '2027-03-05', '2026-12-30'].map(
      day => formatDue(day, '2027-01-01'),
    ),
  ).toEqual(['Bugün', 'Yarın', 'Dün', '5 Mart', '30 Aralık 2026']);
  expect(['2028-02-29', '2027-02-29', '27-1-1', null].map(isDay)).toEqual([
    true,
    false,
    false,
    false,
  ]);
  const weeks = monthWeeks('2027-01');
  expect(weeks[0]).toEqual([
    null,
    null,
    null,
    null,
    '2027-01-01',
    '2027-01-02',
    '2027-01-03',
  ]);
  expect(weeks.flat().filter(Boolean)).toHaveLength(31);
  expect(weeks.every(week => week.length === 7)).toBe(true);
  expect(shiftMonth('2027-01', -1)).toBe('2026-12');
  expect(shiftMonth('2026-12', 1)).toBe('2027-01');
});

test('satır bilgisi ve paylaşım metni', () => {
  const item = {
    id: '1',
    name: 'Fatura',
    note: '',
    due: '2026-12-31',
    done: false,
  };
  const today = '2027-01-01';
  expect(detailOf(item, 'todo', today)).toEqual({
    right: 'Dün',
    below: '',
    late: true,
  });
  expect(detailOf({...item, done: true}, 'todo', today).late).toBe(false);
  expect(detailOf({...item, note: 'mavi'}, 'simple', today)).toEqual({
    right: 'mavi',
    below: '',
    late: false,
  });
  const long = 'abone numarası çekmecede';
  expect(detailOf({...item, note: long}, 'simple', today)).toMatchObject({
    right: '',
    below: long,
  });
  const list = {
    name: 'İşler',
    kind: 'todo',
    sections: [],
    items: [
      {...item, note: 'banka'},
      {...item, id: '2', name: 'Kargo', due: null, done: true},
    ],
  };
  expect(shareText(list, today)).toBe(
    'İşler\n\n▢ Fatura (Dün, banka)\n\nTamamlananlar\n✓ Kargo',
  );
});
