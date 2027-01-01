import {createSlice, nanoid} from '@reduxjs/toolkit';
import {guessCategory} from '../logic/categories';
import {parseEntry} from '../logic/quantity';
import {keyOf} from '../logic/text';

export const HISTORY_LIMIT = 100;
export const COLORS = ['tomato', 'eggplant', 'leaf', 'citrus', 'sea', 'berry'];
const newId = () => nanoid(8);

export const initialState = {
  hydrated: false,
  themeMode: 'system',
  lists: [], // {id, name, color, items: [{id, name, qty, unit, price, category, done}]}
  catalog: [], // {name, count, lastAt, category, unit, price}
  history: [], // {id, listId, name, color, finishedAt, items}
};

const findList = (state, id) => state.lists.find(list => list.id === id);
const findItem = (state, listId, id) =>
  findList(state, listId)?.items.find(item => item.id === id);
const findProduct = (state, name) => {
  const key = keyOf(name);
  return state.catalog.find(product => keyOf(product.name) === key);
};
const fresh = items => items.map(item => ({...item, id: newId(), done: false}));

const slice = createSlice({
  name: 'shop',
  initialState,
  reducers: {
    hydrate: (state, {payload}) => ({...state, ...payload, hydrated: true}),
    setThemeMode(state, {payload}) {
      state.themeMode = payload;
    },
    createList(state, {payload}) {
      state.lists.unshift({...payload, items: payload.items ?? []});
    },
    updateList(state, {payload: {id, ...changes}}) {
      const list = findList(state, id);
      if (list) {
        Object.assign(list, changes);
      }
    },
    removeList(state, {payload}) {
      state.lists = state.lists.filter(list => list.id !== payload);
    },
    restoreList(state, {payload: {list, index}}) {
      if (!findList(state, list.id)) {
        state.lists.splice(index, 0, list);
      }
    },
    addItems: {
      prepare: (listId, text, now = Date.now()) => ({
        payload: {
          listId,
          now,
          entries: parseEntry(text).map(entry => ({...entry, id: newId()})),
        },
      }),
      reducer(state, {payload: {listId, entries, now}}) {
        const list = findList(state, listId);
        if (!list) {
          return;
        }
        entries.forEach(({id, name, qty, unit}) => {
          let product = findProduct(state, name);
          if (!product) {
            product = {
              name,
              count: 0,
              lastAt: 0,
              category: guessCategory(name),
              unit: unit ?? 'adet',
              price: null,
            };
            state.catalog.push(product);
          }
          product.count += 1;
          product.lastAt = now;
          const wantedUnit = unit ?? product.unit;
          const amount = qty ?? 1;
          const same = list.items.find(
            item =>
              keyOf(item.name) === keyOf(name) && item.unit === wantedUnit,
          );
          if (same && !same.done) {
            same.qty = Math.round((same.qty + amount) * 1000) / 1000;
          } else if (same) {
            same.done = false;
            same.qty = amount;
          } else {
            list.items.push({
              id,
              name: product.name,
              qty: amount,
              unit: wantedUnit,
              // Fiyat birime bağlıdır; birim farklıysa eski fiyat yanıltır.
              price: wantedUnit === product.unit ? product.price : null,
              category: product.category,
              done: false,
            });
          }
        });
      },
    },
    toggleItem(state, {payload: {listId, id}}) {
      const item = findItem(state, listId, id);
      if (item) {
        item.done = !item.done;
      }
    },
    updateItem(state, {payload: {listId, item}}) {
      const current = findItem(state, listId, item.id);
      if (!current) {
        return;
      }
      Object.assign(current, item);
      let product = findProduct(state, item.name);
      if (!product) {
        product = {name: item.name, count: 1, lastAt: 0};
        state.catalog.push(product);
      }
      product.category = item.category;
      product.unit = item.unit;
      product.price = item.price;
    },
    removeItem(state, {payload: {listId, id}}) {
      const list = findList(state, listId);
      if (list) {
        list.items = list.items.filter(item => item.id !== id);
      }
    },
    restoreItem(state, {payload: {listId, item, index}}) {
      const list = findList(state, listId);
      if (list && !list.items.some(x => x.id === item.id)) {
        list.items.splice(index, 0, item);
      }
    },
    uncheckAll(state, {payload}) {
      findList(state, payload)?.items.forEach(item => {
        item.done = false;
      });
    },
    // Alınanlar geçmişe gider, alınmayanlar listede kalır.
    finishShopping: {
      prepare: (listId, id = newId(), now = Date.now()) => ({
        payload: {listId, id, now},
      }),
      reducer(state, {payload: {listId, id, now}}) {
        const list = findList(state, listId);
        const bought = list?.items.filter(item => item.done) ?? [];
        if (!bought.length) {
          return;
        }
        state.history.unshift({
          id,
          listId,
          name: list.name,
          color: list.color,
          finishedAt: now,
          items: bought,
        });
        state.history.splice(HISTORY_LIMIT);
        list.items = list.items.filter(item => !item.done);
      },
    },
    undoFinish(state, {payload}) {
      const index = state.history.findIndex(entry => entry.id === payload);
      const list = findList(state, state.history[index]?.listId);
      if (list) {
        list.items.push(...state.history[index].items);
        state.history.splice(index, 1);
      }
    },
    removeHistory(state, {payload}) {
      state.history = state.history.filter(entry => entry.id !== payload);
    },
    restoreHistory(state, {payload: {entry, index}}) {
      if (!state.history.some(x => x.id === entry.id)) {
        state.history.splice(index, 0, entry);
      }
    },
    removeProduct(state, {payload}) {
      const key = keyOf(payload);
      state.catalog = state.catalog.filter(x => keyOf(x.name) !== key);
    },
    restoreProduct(state, {payload}) {
      if (!findProduct(state, payload.name)) {
        state.catalog.push(payload);
      }
    },
  },
});

export const actions = slice.actions;
export default slice;

export const newList = (name, color, items = []) => ({
  id: newId(),
  name,
  color,
  items: fresh(items),
});

// Yeni liste, açık listelerde en az kullanılan rengi alır.
export const nextColor = lists =>
  COLORS.map(color => [color, lists.filter(l => l.color === color).length]).sort(
    (a, b) => a[1] - b[1],
  )[0][0];
