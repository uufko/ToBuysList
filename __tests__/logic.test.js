import {
  formatMoney,
  formatQty,
  itemTotal,
  parseEntry,
  parseNumber,
} from '../src/logic/quantity';
import {guessCategory} from '../src/logic/categories';
import {formatDate, groupItems, shareText, suggest} from '../src/logic/lists';

test.each([
  ['süt', 'Süt', null, null],
  ['2 kg elma', 'Elma', 2, 'kg'],
  ['2kg elma', 'Elma', 2, 'kg'],
  ['1,5 lt süt', 'Süt', 1.5, 'L'],
  ['500 gr kıyma', 'Kıyma', 500, 'g'],
  ['3 ekmek', 'Ekmek', 3, 'adet'],
  ['elma 2 kilo', 'Elma', 2, 'kg'],
  ['yumurta x30', 'Yumurta', 30, 'adet'],
  ['yarım kilo ıspanak', 'Ispanak', 0.5, 'kg'],
  ['bir paket İrmik', 'İrmik', 1, 'paket'],
  ['bir şey al', 'Bir şey al', null, null],
  ['7up', '7up', null, null],
  ['0 elma', '0 elma', null, null],
  ['30lu yumurta', '30lu yumurta', null, null],
  ['İNCİR 3', 'İNCİR', 3, 'adet'],
])('"%s"', (text, name, qty, unit) => {
  expect(parseEntry(text)).toEqual([{name, qty, unit}]);
});

test('virgül ve satırla ayrılan ürünler', () => {
  expect(parseEntry('süt, 1,5 kg elma,\nekmek ,').map(x => x.name)).toEqual([
    'Süt',
    'Elma',
    'Ekmek',
  ]);
  expect(parseEntry('  , ')).toEqual([]);
});

test.each([
  ['elma sirkesi', 'pantry'],
  ['Domates salçası', 'pantry'],
  ['DOMATES', 'fruit'],
  ['Ispanak', 'fruit'],
  ['beyaz peynir', 'dairy'],
  ['peynirli ekmek', 'bakery'],
  ['çilekli süt', 'dairy'],
  ['elma suyu', 'drink'],
  ['su', 'drink'],
  ['susam', 'pantry'],
  ['dana eti', 'meat'],
  ['zeytinyağı', 'pantry'],
  ['zeytin', 'dairy'],
  ['diş macunu', 'care'],
  ['tuvalet kağıdı', 'cleaning'],
  ['çamaşır suyu', 'cleaning'],
  ['tavuk göğsü', 'meat'],
  ['çöp poşeti', 'home'],
  ['kedi maması', 'home'],
  ['kiyma', 'meat'],
  ['dis macunu', 'care'],
  ['ton balığı', 'meat'],
  ['süzme bal', 'dairy'],
  ['zımbırtı', 'other'],
])('kategori: %s', (name, category) => {
  expect(guessCategory(name)).toBe(category);
});

test('para ve miktar yazımı', () => {
  expect(formatMoney(1234567.5)).toBe('1.234.567,50 ₺');
  expect(formatMoney(0)).toBe('0,00 ₺');
  expect(formatQty(10, 'adet')).toBe('10 adet');
  expect(formatQty(1.5, 'kg')).toBe('1,5 kg');
  expect(parseNumber('12,50')).toBe(12.5);
  expect(parseNumber('1.250,50')).toBe(1250.5);
  expect(parseNumber('abc')).toBe(null);
  expect(parseNumber('')).toBe(null);
  expect(itemTotal({qty: 500, unit: 'g', price: 400})).toBe(200);
  expect(itemTotal({qty: 1.5, unit: 'kg', price: 19.99})).toBe(29.99);
  expect(itemTotal({qty: 2, unit: 'adet', price: null})).toBe(0);
});

const item = (name, category, done = false, extra = {}) => ({
  id: name,
  name,
  category,
  done,
  qty: 1,
  unit: 'adet',
  price: null,
  ...extra,
});

test('reyon sırası, alınanlar ve arama', () => {
  const items = [
    item('Su', 'drink'),
    item('Çilek', 'fruit'),
    item('Ekmek', 'bakery', true),
  ];
  const {sections, done} = groupItems(items);
  expect(sections.map(s => s.key)).toEqual(['fruit', 'drink']);
  expect(done.map(x => x.name)).toEqual(['Ekmek']);
  expect(groupItems(items, 'cil').sections[0].data[0].name).toBe('Çilek');
});

test('öneriler', () => {
  const catalog = [
    {name: 'Şeker', count: 1, lastAt: 1},
    {name: 'Süt', count: 5, lastAt: 1},
    {name: 'Kesme şeker', count: 9, lastAt: 1},
  ];
  expect(suggest(catalog, [], '').slice(0, 2)).toEqual(['Kesme şeker', 'Süt']);
  expect(suggest(catalog, [], 'sek')).toEqual(['Şeker', 'Kesme şeker']);
  expect(suggest(catalog, [item('SÜT', 'dairy')], 'süt')).toEqual([]);
  expect(suggest(catalog, [item('SÜT', 'dairy', true)], 'süt')).toEqual(['Süt']);
});

test('paylaşım metni', () => {
  const text = shareText({
    name: 'Hafta sonu',
    items: [
      item('Elma', 'fruit', false, {qty: 2, unit: 'kg', price: 30}),
      item('Süt', 'dairy', true),
    ],
  });
  expect(text).toBe(
    'Hafta sonu\n\nMeyve ve sebze\n▢ Elma (2 kg)\n\nAlınanlar\n✓ Süt\n\nTahmini toplam: 60,00 ₺',
  );
});

test('geçen yılın tarihi yılla yazılır', () => {
  const now = new Date(2027, 0, 1);
  expect(formatDate(new Date(2026, 11, 31).getTime(), now)).toBe('31 Aralık 2026');
  expect(formatDate(now.getTime(), now)).toBe('1 Ocak');
});
