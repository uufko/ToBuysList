// Tarihler yerel gün olarak 'YYYY-AA-GG' biçiminde tutulur.
const MONTHS =
  'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(
    ' ',
  );
export const WEEKDAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];

const toKey = date =>
  [
    String(date.getFullYear()).padStart(4, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
// Öğlen saati, yaz saati geçişinde günün kaymasını önler.
const toDate = key => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
};

export const todayKey = (now = new Date()) => toKey(now);
export const isDay = value =>
  typeof value === 'string' &&
  /^[1-9]\d{3}-\d{2}-\d{2}$/.test(value) &&
  toKey(toDate(value)) === value;

export const addDays = (key, days) => {
  const date = toDate(key);
  date.setDate(date.getDate() + days);
  return toKey(date);
};
// Gelecek ilk cumartesi; hafta sonundaysak bir sonraki.
export const weekend = today => {
  const day = toDate(today).getDay();
  return addDays(today, day === 6 ? 7 : 6 - day);
};

export const dayLabel = key => {
  const date = toDate(key);
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
};
export const formatDue = (key, today) => {
  if (key === today) {
    return 'Bugün';
  }
  if (key === addDays(today, 1)) {
    return 'Yarın';
  }
  if (key === addDays(today, -1)) {
    return 'Dün';
  }
  return key.slice(0, 4) === today.slice(0, 4)
    ? dayLabel(key)
    : `${dayLabel(key)} ${key.slice(0, 4)}`;
};

export const monthLabel = month =>
  `${MONTHS[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;
export const shiftMonth = (month, step) => {
  const date = toDate(`${month}-01`);
  date.setMonth(date.getMonth() + step);
  return toKey(date).slice(0, 7);
};
// Pazartesiyle başlayan haftalar; ayın dışındaki günler null.
export const monthWeeks = month => {
  const first = toDate(`${month}-01`);
  const count = new Date(
    first.getFullYear(),
    first.getMonth() + 1,
    0,
  ).getDate();
  const days = Array(((first.getDay() + 6) % 7) + count).fill(null);
  for (let day = 1; day <= count; day++) {
    days[days.length - count + day - 1] = `${month}-${String(day).padStart(
      2,
      '0',
    )}`;
  }
  while (days.length % 7) {
    days.push(null);
  }
  return Array.from({length: days.length / 7}, (_, i) =>
    days.slice(i * 7, i * 7 + 7),
  );
};
