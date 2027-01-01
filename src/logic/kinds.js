// Liste türleri. Tür yalnızca neyin gösterileceğini belirler; bilgi silmez.
export const KINDS = [
  {key: 'simple', label: 'Sade liste', note: 'Yalnızca maddeler ve bölümler'},
  {key: 'todo', label: 'Yapılacaklar', note: 'Maddelere tarih eklenir'},
  {key: 'shopping', label: 'Alışveriş', note: 'Miktar, fiyat ve reyonlar'},
  {key: 'trip', label: 'Yolculuk', note: 'Hazır bölümlerle başlar'},
];
export const isKind = key => KINDS.some(kind => kind.key === key);
export const hasDue = kind => kind === 'todo' || kind === 'trip';
export const hasSections = kind => kind === 'simple' || kind === 'trip';

export const TRIP_SECTIONS = [
  {id: 'belgeler', name: 'Belgeler'},
  {id: 'canta', name: 'Çanta'},
  {id: 'evden', name: 'Evden çıkmadan'},
];
