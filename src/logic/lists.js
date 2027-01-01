import {CATEGORIES, categoryLabel} from './categories';
import {formatMoney, formatQty, sumItems} from './quantity';
import {compareTr, fold, keyOf} from './text';

export const STARTERS = [
  'Ekmek',
  'Süt',
  'Yumurta',
  'Domates',
  'Su',
  'Peynir',
  'Soğan',
  'Patates',
  'Çay',
  'Makarna',
];

// Açık ürünler reyon sırasıyla; alınanlar ayrı döner.
export const groupItems = (items, query = '') => {
  const text = fold(query.trim());
  const shown = items.filter(item => fold(item.name).includes(text));
  const open = shown.filter(item => !item.done);
  return {
    sections: CATEGORIES.map(({key, label}) => ({
      key,
      title: label,
      data: open.filter(item => item.category === key),
    })).filter(section => section.data.length > 0),
    done: shown.filter(item => item.done),
  };
};

export const sortCatalog = (catalog, order) => {
  const rows = [...catalog];
  if (order === 'recent') {
    return rows
      .filter(x => x.lastAt > 0)
      .sort((a, b) => b.lastAt - a.lastAt || compareTr(a.name, b.name));
  }
  if (order === 'frequent') {
    return rows
      .filter(x => x.count > 0)
      .sort((a, b) => b.count - a.count || b.lastAt - a.lastAt);
  }
  return rows.sort((a, b) => compareTr(a.name, b.name));
};

// Yazarken eşleşenler, boşken sık alınanlar; listede zaten olan önerilmez.
export const suggest = (catalog, items, query, limit = 12) => {
  const present = new Set(items.filter(i => !i.done).map(i => keyOf(i.name)));
  const ranked = [...catalog].sort(
    (a, b) => b.count - a.count || b.lastAt - a.lastAt,
  );
  const known = new Set(ranked.map(x => keyOf(x.name)));
  const names = [
    ...ranked.map(x => x.name),
    ...STARTERS.filter(name => !known.has(keyOf(name))),
  ].filter(name => !present.has(keyOf(name)));
  const text = fold(query.trim());
  if (!text) {
    return names.slice(0, limit);
  }
  const starts = names.filter(name => fold(name).startsWith(text));
  const inside = names.filter(
    name => !fold(name).startsWith(text) && fold(name).includes(` ${text}`),
  );
  return [...starts, ...inside].slice(0, limit);
};

export const shareText = list => {
  const {sections, done} = groupItems(list.items);
  const line = mark => item =>
    `${mark} ${item.name}${
      item.qty === 1 && item.unit === 'adet'
        ? ''
        : ` (${formatQty(item.qty, item.unit)})`
    }`;
  const total = sumItems(list.items);
  return [
    list.name,
    ...sections.map(({key, data}) =>
      ['', categoryLabel(key), ...data.map(line('▢'))].join('\n'),
    ),
    done.length > 0 && ['', 'Alınanlar', ...done.map(line('✓'))].join('\n'),
    total > 0 && `\nTahmini toplam: ${formatMoney(total)}`,
  ]
    .filter(Boolean)
    .join('\n');
};

const MONTHS =
  'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(
    ' ',
  );
export const formatDate = (ms, now = new Date()) => {
  const date = new Date(ms);
  const day = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
  return date.getFullYear() === now.getFullYear()
    ? day
    : `${day} ${date.getFullYear()}`;
};
