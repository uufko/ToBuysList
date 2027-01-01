import {createContext, useContext} from 'react';

export const REGULAR = 'SchibstedGrotesk-Regular';
export const MEDIUM = 'SchibstedGrotesk-Medium';
export const SEMIBOLD = 'SchibstedGrotesk-SemiBold';
export const BOLD = 'SchibstedGrotesk-Bold';

// Renkler docs/tasarim/TASARIM.md tablosundan gelir.
// Dolu, dolu üstünde ikincil yazı ve halka, açık yumuşak/yazısı, koyu yumuşak/yazısı
const TONES = {
  sea: [
    'Mavi',
    '#1F4F7D',
    '#D5E4F2',
    '#A9C6E1',
    '#E0EBF6',
    '#183E63',
    '#16293C',
    '#A6CBEE',
  ],
  eggplant: [
    'Mor',
    '#54397A',
    '#E4DAF1',
    '#C2AEDD',
    '#ECE5F5',
    '#3F2A5C',
    '#2C2140',
    '#CDB8EA',
  ],
  leaf: [
    'Yeşil',
    '#1F5A3A',
    '#D3E8DA',
    '#A3CDB3',
    '#DFEEE4',
    '#1A4A30',
    '#17301F',
    '#A5D6B4',
  ],
  citrus: [
    'Turuncu',
    '#8A4B0F',
    '#F7E3CC',
    '#E6C499',
    '#FAE8D2',
    '#653608',
    '#38260F',
    '#EBC08A',
  ],
  tomato: [
    'Kırmızı',
    '#A33324',
    '#FADFD9',
    '#EDB0A6',
    '#FBE4DF',
    '#7A2115',
    '#3D1D18',
    '#F3B3A8',
  ],
  berry: [
    'Pembe',
    '#84325A',
    '#F5DCE7',
    '#DFABC4',
    '#F8E3EB',
    '#642344',
    '#3A1A29',
    '#EDB0C9',
  ],
};
export const TONE_KEYS = Object.keys(TONES);
export const toneName = key => TONES[key][0];

// solid: dolu alan, iki görünümde de beyaz yazıyla. mark: zemin üstündeki başlık
// ve işaret rengi; koyu görünümde okunur kalması için yumuşak yazı rengidir.
export const toneOf = (key, theme) => {
  const [, solid, pale, ring, soft, onSoft, darkSoft, darkOnSoft] = TONES[key];
  return theme.dark
    ? {solid, pale, ring, soft: darkSoft, onSoft: darkOnSoft, mark: darkOnSoft}
    : {solid, pale, ring, soft, onSoft, mark: solid};
};

const light = {
  dark: false,
  bg: '#FFFFFF',
  ink: '#1A1C1B',
  muted: '#5F6562',
  field: '#EFF2F0',
  primary: '#1A1C1B',
  onPrimary: '#FFFFFF',
  ring: '#8A938E',
  error: '#B3261E',
  scrim: 'rgba(26,28,27,0.45)',
};

const dark = {
  dark: true,
  bg: '#111312',
  ink: '#ECEFED',
  muted: '#9BA39F',
  field: '#222624',
  primary: '#ECEFED',
  onPrimary: '#111312',
  ring: '#747D78',
  error: '#FF9A92',
  scrim: 'rgba(0,0,0,0.65)',
};

export const resolveTheme = (mode, system) =>
  (mode === 'system' ? system : mode) === 'dark' ? dark : light;

export const ThemeContext = createContext(light);
export const useTheme = () => useContext(ThemeContext);
