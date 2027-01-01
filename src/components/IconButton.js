import {Image, StyleSheet, TouchableOpacity} from 'react-native';
import React from 'react';

const IconButton = ({source, label, onPress}) => (
  <TouchableOpacity
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    style={styles.button}>
    <Image source={source} style={styles.image} resizeMode="contain" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {width: 40, height: 40},
});

export default IconButton;
