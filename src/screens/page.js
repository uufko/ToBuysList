import {StyleSheet} from 'react-native';

export const page = StyleSheet.create({
  fill: {flex: 1},
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    padding: 16,
    gap: 12,
  },
  wrap: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  bar: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
  },
  row: {flexDirection: 'row', alignItems: 'center', gap: 8},
});
