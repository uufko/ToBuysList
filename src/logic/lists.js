import {CATEGORIES, categoryLabel} from './categories';
import {formatDue, todayKey} from './dates';
import {hasDue} from './kinds';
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

// Tarihe göre, tarihsizler sonda; eşitlerde ekleme sırası korunur.
const byDue = items =>
  [...items].sort((a, b) =>
    a.due === b.due ? 0 : !a.due ? 1 : !b.due ? -1 : a.due < b.due ? -1 : 1,
  );

// Listenin türüne göre bölümler. title null ise başlık yazılmaz.
export const groupList = (list, query = '') => {
  if (list.kind === 'shopping') {
    return groupItems(list.items, query);
  }
  const text = fold(query.trim());
  const shown = list.items.filter(item =>
    fold(`${item.name} ${item.note}`).includes(text),
  );
  const open = shown.filter(item => !item.done);
  const done = shown.filter(item => item.done);
  if (list.kind === 'todo') {
    return {
      sections: open.length
        ? [{key: 'open', title: null, data: byDue(open)}]
        : [],
      done,
    };
  }
  // Silinmiş bölüme bağlı madde bölümsüz görünür.
  const ids = new Set(list.sections.map(section => section.id));
  const loose = open.filter(item => !ids.has(item.sectionId));
  return {
    sections: [
      ...(loose.length ? [{key: 'open', title: null, data: loose}] : []),
      ...list.sections
        .map(({id, name}) => ({
          key: `s-${id}`,
          title: name,
          data: open.filter(item => item.sectionId === id),
        }))
        .filter(section => section.data.length || !text),
    ],
    done,
  };
};
export const openItems = list =>
  groupList(list).sections.flatMap(section => section.data);

// Satırda görünen bilgi: kısa olan sağda, uzun not adın altında.
export const detailOf = (item, kind, today) => {
  if (kind === 'shopping') {
    const amount = formatQty(item.qty, item.unit).replace(' adet', '');
    return {right: amount, below: '', late: false};
  }
  const due = hasDue(kind) && item.due ? formatDue(item.due, today) : '';
  const right = due || (item.note.length <= 12 ? item.note : '');
  return {
    right,
    below: item.note !== right ? item.note : '',
    late: !!due && !item.done && item.due < today,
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

const sharePlain = (list, today) => {
  const {sections, done} = groupList(list);
  const line = mark => item => {
    const extra = [
      hasDue(list.kind) && item.due && formatDue(item.due, today),
      item.note,
    ].filter(Boolean);
    return `${mark} ${item.name}${
      extra.length ? ` (${extra.join(', ')})` : ''
    }`;
  };
  return [
    list.name,
    ...sections
      .filter(section => section.data.length)
      .map(({title, data}) =>
        ['', title, ...data.map(line('▢'))]
          .filter(row => row !== null)
          .join('\n'),
      ),
    done.length > 0 && ['', 'Tamamlananlar', ...done.map(line('✓'))].join('\n'),
  ]
    .filter(Boolean)
    .join('\n');
};

export const shareText = (list, today = todayKey()) => {
  if (list.kind && list.kind !== 'shopping') {
    return sharePlain(list, today);
  }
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
