import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {FONT, useTheme} from '../theme/theme';

const Header = ({title, children}) => {
  const theme = useTheme();
  return (
    <View style={[styles.container, {backgroundColor: theme.view}]}>
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        style={[styles.title, {color: theme.font}]}>
        {title}
      </Text>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    borderRadius: 15,
    marginVertical: 2,
    paddingHorizontal: 10,
  },
  title: {flex: 1, fontFamily: FONT, fontSize: 26, padding: 5},
});

export default Header;
