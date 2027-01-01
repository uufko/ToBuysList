import {StyleSheet} from 'react-native';

export const page = StyleSheet.create({
  fill: {flex: 1},
  column: {width: '100%', maxWidth: 640, alignSelf: 'center'},
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  wrap: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  row: {flexDirection: 'row', alignItems: 'center'},
});
