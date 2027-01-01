import AsyncStorage from '@react-native-async-storage/async-storage';
import {guessCategory, isCategory} from '../logic/categories';
import {isDay} from '../logic/dates';
import {isKind} from '../logic/kinds';
import {UNITS} from '../logic/quantity';
import {keyOf, lowerTr, sentence, tidy, upperTr} from '../logic/text';
import {BLANK, COLORS, initialState} from './slice';

const KEY = 'alisveris.v2';
// 1.x anahtarları okunur ama silinmez; taşıma yarıda kalırsa veri yerindedir.
const OLD = ['product', 'number', 'copyList', 'list2', 'theme'];

const parse = text => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};
const list = value => (Array.isArray(value) ? value : []);
const text = value => (typeof value === 'string' ? tidy(value) : '');
const positive = (value, fallback) =>
  Number.isFinite(value) && value > 0 ? value : fallback;
const uniqueBy = (items, key) => {
  const seen = new Set();
  return items.filter(item => {
    const id = key(item);
    return !seen.has(id) && seen.add(id);
  });
};

const readItems = value =>
  uniqueBy(
    list(value)
      .filter(item => text(item?.name) && text(item?.id))
      .map(item => ({
        id: item.id,
        name: text(item.name),
        qty: positive(item.qty, 1),
        unit: UNITS.includes(item.unit) ? item.unit : 'adet',
        price: positive(item.price, null),
        category: isCategory(item.category) ? item.category : 'other',
        done: item.done === true,
        note: text(item.note),
        due: isDay(item.due) ? item.due : null,
        sectionId: text(item.sectionId) || null,
      })),
    item => item.id,
  );

const readList = value => ({
  id: value.id,
  name: text(value.name) || 'Alışveriş',
  color: COLORS.includes(value.color) ? value.color : COLORS[0],
  // Türü olmayan kayıtlar genel listeden önceki sürümlerindir.
  kind: isKind(value.kind) ? value.kind : 'shopping',
  sections: uniqueBy(
    list(value.sections)
      .filter(x => text(x?.id) && text(x?.name))
      .map(x => ({id: x.id, name: text(x.name)})),
    x => x.id,
  ),
  items: readItems(value.items),
});

const readV2 = data => ({
  themeMode: ['light', 'dark'].includes(data.themeMode)
    ? data.themeMode
    : 'system',
  lists: uniqueBy(
    list(data.lists)
      .filter(x => text(x?.id))
      .map(readList),
    x => x.id,
  ),
  catalog: uniqueBy(
    list(data.catalog)
      .filter(x => text(x?.name))
      .map(x => ({
        name: text(x.name),
        count: positive(x.count, 0),
        lastAt: positive(x.lastAt, 0),
        category: isCategory(x.category) ? x.category : 'other',
        unit: UNITS.includes(x.unit) ? x.unit : 'adet',
        price: positive(x.price, null),
      })),
    x => keyOf(x.name),
  ),
  history: uniqueBy(
    list(data.history)
      .filter(x => text(x?.id))
      .map(x => ({
        ...readList(x),
        listId: text(x.listId),
        finishedAt: positive(x.finishedAt, 0),
      })),
    x => x.id,
  ),
});

// 1.x her adı büyük harfe çeviriyordu; "SÜT" artık "Süt" olarak görünür.
const oldName = value => {
  const name = text(value);
  return name === upperTr(name) ? sentence(lowerTr(name)) : name;
};

export const migrateV1 = stored => {
  const counts = list(parse(stored.number));
  const items = uniqueBy(
    list(parse(stored.product))
      .map((name, index) => ({
        id: `old-${index}`,
        name: oldName(name),
        qty: Math.max(1, Math.floor(Number(counts[index])) || 1),
        unit: 'adet',
        price: null,
        category: guessCategory(oldName(name)),
        done: false,
        ...BLANK,
      }))
      .filter(item => item.name),
    item => keyOf(item.name),
  );
  const saved = parse(stored.copyList);
  const names = Array.isArray(saved)
    ? saved
    : list(parse(stored.list2)).map(x => x?.product);
  const catalog = uniqueBy(
    [...names.map(oldName), ...items.map(item => item.name)]
      .filter(Boolean)
      .map(name => ({
        name,
        count: 0,
        lastAt: 0,
        category: guessCategory(name),
        unit: 'adet',
        price: null,
      })),
    x => keyOf(x.name),
  );
  return {
    ...initialState,
    hydrated: undefined,
    themeMode: {false: 'dark', true: 'light'}[stored.theme] ?? 'system',
    lists:
      items.length || catalog.length
        ? [
            {
              id: 'old',
              name: 'Alınacaklar',
              color: COLORS[0],
              kind: 'shopping',
              sections: [],
              items,
            },
          ]
        : [],
    catalog,
  };
};

export const loadState = async () => {
  const stored = Object.fromEntries(await AsyncStorage.multiGet([KEY, ...OLD]));
  const data = parse(stored[KEY]);
  return data ? readV2(data) : migrateV1(stored);
};

export const saveState = ({hydrated, ...state}) =>
  AsyncStorage.setItem(KEY, JSON.stringify(state));
