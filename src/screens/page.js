import {StyleSheet} from 'react-native';

export const page = StyleSheet.create({
  fill: {flex: 1},
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  wrap: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  // Liste satırı: zemin yok, yalnızca ince ayraç.
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  // Simge, dokunma alanı küçülmeden sağ kenara hizalanır.
  end: {marginRight: -12},
});
