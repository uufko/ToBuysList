import React, {createContext, useContext, useMemo} from 'react';

export const DISPLAY = 'IndieFlower-Regular';

// base: beyaz yazı taşıyan zemin; soft/bright: açık ve koyu temadaki vurgular.
export const TONES = {
  tomato: ['Domates', '#BC3120', '#FBE4E0', '#FF9A8B', '#3E1F1B'],
  eggplant: ['Patlıcan', '#5B3A7A', '#ECE4F4', '#C9A9EA', '#2D2139'],
  leaf: ['Ispanak', '#2F6B2C', '#E0F0DE', '#94D08E', '#1D3320'],
  citrus: ['Portakal', '#964900', '#FCEAD3', '#F5B56A', '#3A2813'],
  sea: ['Deniz', '#1F5D8C', '#DDECF7', '#8CC4EE', '#162E40'],
  berry: ['Böğürtlen', '#9C295B', '#F8E0EB', '#F59BC0', '#3B1A2A'],
};
export const toneName = key => TONES[key][0];
export const toneBase = key => TONES[key][1];

const light = {
  dark: false,
  bg: '#F0F1F6',
  card: '#FFFFFF',
  field: '#F6F7FA',
  ink: '#20222B',
  muted: '#595D6B',
  line: '#D5D8E2',
  snack: '#20222B',
  onSnack: '#FFFFFF',
  snackAction: '#FFC27A',
  scrim: 'rgba(20,21,28,0.5)',
};
const dark = {
  dark: true,
  bg: '#121318',
  card: '#1E2029',
  field: '#16171E',
  ink: '#EEEFF5',
  muted: '#A8ACBB',
  line: '#383B49',
  snack: '#EEEFF5',
  onSnack: '#20222B',
  snackAction: '#964900',
  scrim: 'rgba(0,0,0,0.6)',
};

export const withTone = (theme, key) => {
  const [, base, soft, bright, deep] = TONES[key];
  return theme.dark
    ? {...theme, base, accent: bright, onAccent: '#16171E', tint: deep, onTint: bright}
    : {...theme, base, accent: base, onAccent: '#FFFFFF', tint: soft, onTint: base};
};

export const resolveTheme = (mode, system) =>
  withTone((mode === 'system' ? system : mode) === 'dark' ? dark : light, 'eggplant');

export const ThemeContext = createContext(withTone(light, 'eggplant'));
export const useTheme = () => useContext(ThemeContext);

// Altındaki düğme, işaret kutusu ve seçimler listenin rengini alır.
export const Tone = ({color, children}) => {
  const theme = useTheme();
  const value = useMemo(() => withTone(theme, color), [theme, color]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
