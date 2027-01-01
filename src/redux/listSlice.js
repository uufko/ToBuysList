import {createSlice} from '@reduxjs/toolkit';

// Cihaz dili ne olursa olsun Türkçe büyük harf kuralını uygular (i -> İ, ı -> I).
export const normalizeProduct = text =>
  text
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/i/g, 'İ')
    .replace(/ı/g, 'I')
    .toUpperCase();

const sortTr = products => products.sort((a, b) => a.localeCompare(b, 'tr'));

const listSlice = createSlice({
  name: 'list',
  initialState: {
    hydrated: false,
    // Kayıtlı ürünler (alt bölüm)
    catalog: [],
    // Alınacaklar (üst bölüm): {name, count}
    items: [],
    lightTheme: true,
  },
  reducers: {
    hydrate(state, {payload}) {
      state.catalog = sortTr([...payload.catalog]);
      state.items = payload.items;
      state.lightTheme = payload.lightTheme;
      state.hydrated = true;
    },
    addProduct(state, {payload}) {
      const name = normalizeProduct(payload);
      if (name && !state.catalog.includes(name)) {
        state.catalog.push(name);
        sortTr(state.catalog);
      }
    },
    removeProduct(state, {payload}) {
      state.catalog = state.catalog.filter(name => name !== payload);
    },
    increaseItem(state, {payload}) {
      const item = state.items.find(({name}) => name === payload);
      if (item) {
        item.count += 1;
      } else {
        state.items.push({name: payload, count: 1});
      }
    },
    decreaseItem(state, {payload}) {
      const index = state.items.findIndex(({name}) => name === payload);
      if (index < 0) {
        return;
      }
      state.items[index].count -= 1;
      if (state.items[index].count <= 0) {
        state.items.splice(index, 1);
      }
    },
    toggleTheme(state) {
      state.lightTheme = !state.lightTheme;
    },
  },
});

export const {
  hydrate,
  addProduct,
  removeProduct,
  increaseItem,
  decreaseItem,
  toggleTheme,
} = listSlice.actions;
export default listSlice;
