import AsyncStorage from '@react-native-async-storage/async-storage';

// Anahtarlar ve biçimleri 1.6.3 ile aynıdır: güncelleyen kullanıcının listesi korunur.
const KEYS = {
  products: 'product',
  counts: 'number',
  catalog: 'copyList',
  theme: 'theme',
  // Eski sürümlerin ürün listesi; yalnızca copyList yoksa okunur.
  legacyCatalog: 'list2',
};

const parse = text => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const names = value =>
  Array.isArray(value)
    ? [...new Set(value.filter(v => typeof v === 'string' && v.trim()))]
    : null;

export const loadList = async () => {
  const stored = Object.fromEntries(
    await AsyncStorage.multiGet(Object.values(KEYS)),
  );
  const counts = parse(stored[KEYS.counts]);
  const products = parse(stored[KEYS.products]);
  const legacy = parse(stored[KEYS.legacyCatalog]);

  const items = [];
  if (Array.isArray(products)) {
    products.forEach((name, index) => {
      const known = items.some(item => item.name === name);
      if (typeof name === 'string' && name.trim() && !known) {
        const count = Number(counts?.[index]);
        items.push({name, count: count >= 1 ? Math.floor(count) : 1});
      }
    });
  }

  return {
    items,
    catalog:
      names(parse(stored[KEYS.catalog])) ??
      names(Array.isArray(legacy) ? legacy.map(p => p?.product) : null) ??
      [],
    lightTheme: parse(stored[KEYS.theme]) !== false,
  };
};

// Ürün ve adet tek işlemde yazılır; biri eksik kalıp liste kaymaz.
export const saveList = ({items, catalog, lightTheme}) =>
  AsyncStorage.multiSet([
    [KEYS.products, JSON.stringify(items.map(item => item.name))],
    [KEYS.counts, JSON.stringify(items.map(item => item.count))],
    [KEYS.catalog, JSON.stringify(catalog)],
    [KEYS.theme, JSON.stringify(lightTheme)],
  ]);
