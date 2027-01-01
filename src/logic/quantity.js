import {lowerTr, sentence, tidy} from './text';

export const UNITS = ['adet', 'kg', 'g', 'L', 'ml', 'paket', 'kutu', 'şişe', 'demet'];

const ALIASES = {
  adet: 'adet',
  tane: 'adet',
  kg: 'kg',
  kilo: 'kg',
  kilogram: 'kg',
  g: 'g',
  gr: 'g',
  gram: 'g',
  l: 'L',
  lt: 'L',
  litre: 'L',
  ml: 'ml',
  mililitre: 'ml',
  paket: 'paket',
  pk: 'paket',
  kutu: 'kutu',
  şişe: 'şişe',
  demet: 'demet',
};
const UNIT = Object.keys(ALIASES)
  .sort((a, b) => b.length - a.length)
  .join('|');
const NUMBER = '\\d{1,4}(?:[.,]\\d{1,3})?';
const LEADING = new RegExp(
  `^(${NUMBER}|yarım|bir)\\s*(?:x\\s+|(${UNIT})\\s+|\\s)(\\S.*)$`,
);
const TRAILING = new RegExp(`^(.*\\S)\\s+(?:x\\s*)?(${NUMBER})\\s*(${UNIT})?$`);

export const parseNumber = text => {
  const clean = String(text ?? '').trim();
  // "1.250,50" gibi binlik noktalı yazımı da kabul eder.
  const plain = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(clean)
    ? clean.replace(/\./g, '')
    : clean;
  const value = plain.replace(',', '.');
  return /^\d+(\.\d*)?$|^\.\d+$/.test(value) ? Number(value) : null;
};

const words = {yarım: 0.5, bir: 1};

const parseOne = raw => {
  const text = tidy(raw);
  // Türkçe küçük harf uzunluğu değiştirmez, bu yüzden konumlar korunur.
  const lower = lowerTr(text);
  const lead = lower.match(LEADING);
  if (lead) {
    const [, number, unit, name] = lead;
    const qty = words[number] ?? parseNumber(number);
    // "bir" ve "yarım" yalnızca birimle miktar sayılır: "bir kilo elma".
    if (qty > 0 && (unit || !(number in words))) {
      return {
        name: sentence(text.slice(text.length - name.length)),
        qty,
        unit: ALIASES[unit] ?? 'adet',
      };
    }
  }
  const tail = lower.match(TRAILING);
  if (tail && parseNumber(tail[2]) > 0) {
    return {
      name: sentence(text.slice(0, tail[1].length)),
      qty: parseNumber(tail[2]),
      unit: ALIASES[tail[3]] ?? 'adet',
    };
  }
  return {name: sentence(text), qty: null, unit: null};
};

// "süt, 2 kg elma" iki üründür; "1,5 L süt" içindeki virgül ayırmaz.
export const parseEntry = text =>
  text
    .split(/[\n;]|,(?!\d)/)
    .filter(part => part.trim())
    .map(parseOne);

const trim = (value, digits) =>
  value.toFixed(digits).replace(/\.?0+$/, '').replace('.', ',');

export const formatQty = (qty, unit) => `${trim(qty, 3)} ${unit}`;

// Gram ve mililitrede fiyat, kilogram ve litre fiyatı olarak girilir.
export const priceUnit = unit => ({g: 'kg', ml: 'L'}[unit] ?? unit);

export const itemTotal = ({qty, unit, price}) =>
  price === null
    ? 0
    : Math.round(qty * price * (priceUnit(unit) === unit ? 100 : 0.1)) / 100;

export const sumItems = items =>
  Math.round(items.reduce((sum, item) => sum + itemTotal(item), 0) * 100) / 100;

export const formatMoney = value => {
  const [whole, cents] = value.toFixed(2).split('.');
  return `${whole.replace(/\B(?=(\d{3})+$)/g, '.')},${cents} ₺`;
};

export const stepFor = unit => ({kg: 0.5, L: 0.5, g: 50, ml: 50}[unit] ?? 1);
