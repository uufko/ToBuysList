import {createContext, useContext} from 'react';

// Liste renkleri yalnızca adın yanındaki noktada görünür: [ad, açık, koyu].
const TONES = {
  tomato: ['Domates', '#B5382A', '#E98A7D'],
  eggplant: ['Patlıcan', '#6A4C8C', '#B79AD6'],
  leaf: ['Ispanak', '#3B7A4B', '#86C296'],
  citrus: ['Portakal', '#B36A1E', '#DFA766'],
  sea: ['Deniz', '#33699A', '#86B4DB'],
  berry: ['Böğürtlen', '#9A4468', '#D993B1'],
};
export const toneName = key => TONES[key][0];
export const toneColor = (key, theme) => TONES[key][theme.dark ? 2 : 1];

const light = {
  dark: false,
  bg: '#FAFAFA',
  sheet: '#FFFFFF',
  surface: '#F0F0F1',
  tint: '#F8E4E1',
  raised: '#FFFFFF',
  ink: '#1B1B1D',
  muted: '#69696E',
  line: '#E3E3E5',
  accent: '#B5382A',
  onAccent: '#FFFFFF',
  error: '#B3261E',
  snack: '#2A2A2D',
  onSnack: '#FFFFFF',
  snackAction: '#F2AFA5',
  scrim: 'rgba(0,0,0,0.4)',
};

const dark = {
  dark: true,
  bg: '#121214',
  sheet: '#1C1C1F',
  surface: '#27272B',
  tint: '#42241F',
  raised: '#404046',
  ink: '#EDEDEF',
  muted: '#A0A0A6',
  line: '#2C2C30',
  accent: '#EE9488',
  onAccent: '#3A0E08',
  error: '#F2A59F',
  snack: '#EDEDEF',
  onSnack: '#1B1B1D',
  snackAction: '#9E2E21',
  scrim: 'rgba(0,0,0,0.6)',
};

export const resolveTheme = (mode, system) =>
  (mode === 'system' ? system : mode) === 'dark' ? dark : light;

export const ThemeContext = createContext(light);
export const useTheme = () => useContext(ThemeContext);
