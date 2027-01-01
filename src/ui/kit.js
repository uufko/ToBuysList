import React, {useEffect, useRef, useState} from 'react';
import {
  AccessibilityInfo,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ICONS} from './iconPaths';
import {DISPLAY, useTheme} from './theme';

let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled()
  .then(value => {
    reduceMotion = value;
  })
  .catch(() => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
  reduceMotion = value;
});

export const animate = (value, toValue, duration = 180) =>
  Animated.timing(value, {
    toValue,
    duration: reduceMotion ? 0 : duration,
    useNativeDriver: true,
  });

export const Icon = ({name, size = 24, color}) => {
  const theme = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={ICONS[name]} fill={color ?? theme.ink} />
    </Svg>
  );
};

export const Txt = ({kind = 'body', color, style, ...props}) => {
  const theme = useTheme();
  const base = kind === 'small' || kind === 'label' ? theme.muted : theme.ink;
  return (
    <Text
      accessibilityRole={
        kind === 'title' || kind === 'heading' ? 'header' : undefined
      }
      style={[styles[kind], {color: color ?? base}, style]}
      {...props}
    />
  );
};

// İçerik değişince hafifçe belirir.
export const Appear = ({children, style, from = 10}) => {
  const [value] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const animation = animate(value, 1, 220);
    animation.start();
    return () => animation.stop();
  }, [value]);
  const translateY = value.interpolate({
    inputRange: [0, 1],
    outputRange: [from, 0],
  });
  return (
    <Animated.View style={[style, {opacity: value, transform: [{translateY}]}]}>
      {children}
    </Animated.View>
  );
};

export const IconButton = ({name, label, onPress, color, selected}) => {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : {selected}}
      onPress={onPress}
      android_ripple={{color: theme.line, borderless: true, radius: 24}}
      style={styles.iconButton}>
      <Icon name={name} color={color} />
    </Pressable>
  );
};

export const Button = ({label, icon, onPress, quiet, dimmed, style}) => {
  const theme = useTheme();
  const [scale] = useState(() => new Animated.Value(1));
  const color = quiet ? theme.ink : dimmed ? theme.onTint : theme.onAccent;
  const fill = quiet ? 'transparent' : dimmed ? theme.tint : theme.accent;
  return (
    <Animated.View
      style={[
        styles.button,
        {
          backgroundColor: fill,
          borderColor: quiet ? theme.line : fill,
          transform: [{scale}],
        },
        style,
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        onPressIn={() => animate(scale, 0.97, 80).start()}
        onPressOut={() => animate(scale, 1, 120).start()}
        android_ripple={{color: 'rgba(0,0,0,0.12)'}}
        style={styles.buttonInner}>
        {icon && <Icon name={icon} size={22} color={color} />}
        <Text style={[styles.buttonText, {color}]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
};

export const Chip = ({label, selected, onPress, icon, style, lines = 1}) => {
  const theme = useTheme();
  const color = selected ? theme.onTint : theme.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{selected: !!selected}}
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.tint : theme.card,
          borderColor: selected ? theme.accent : theme.line,
        },
        style,
      ]}>
      {icon && <Icon name={icon} size={18} color={color} />}
      <Text numberOfLines={lines} style={[styles.chipText, {color}]}>
        {label}
      </Text>
    </Pressable>
  );
};

export const Field = React.forwardRef(({style, ...props}, ref) => {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={theme.muted}
      selectionColor={theme.accent}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[
        styles.field,
        {
          color: theme.ink,
          backgroundColor: theme.field,
          borderColor: focused ? theme.ink : theme.line,
        },
        style,
      ]}
      {...props}
    />
  );
});

export const Sheet = ({title, onClose, children, footer, scroll = true}) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior="padding"
        style={[
          styles.sheetRoot,
          {paddingTop: insets.top + 24, backgroundColor: theme.scrim},
        ]}>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
        <View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            !scroll && styles.fill,
            {backgroundColor: theme.card, paddingBottom: insets.bottom + 12},
          ]}>
          <View style={styles.sheetHead}>
            <Txt kind="heading" style={styles.fill}>
              {title}
            </Txt>
            <IconButton name="close" label="Kapat" onPress={onClose} />
          </View>
          {scroll ? (
            <ScrollView
              style={styles.shrink}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.sheetBody}>
              {children}
            </ScrollView>
          ) : (
            children
          )}
          {footer && <View style={styles.sheetFoot}>{footer}</View>}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export const Empty = ({icon, title, text, action, onAction}) => {
  const theme = useTheme();
  return (
    <Appear style={styles.empty}>
      <View style={[styles.emptyIcon, {backgroundColor: theme.tint}]}>
        <Icon name={icon} size={32} color={theme.onTint} />
      </View>
      <Txt kind="heading" style={styles.center}>
        {title}
      </Txt>
      {text && (
        <Txt style={styles.center} color={theme.muted}>
          {text}
        </Txt>
      )}
      {action && <Button label={action} onPress={onAction} />}
    </Appear>
  );
};

export const Snackbar = ({snack, onHide}) => {
  const theme = useTheme();
  const hide = useRef(onHide);
  useEffect(() => {
    hide.current = onHide;
  });
  useEffect(() => {
    if (!snack) {
      return;
    }
    AccessibilityInfo.announceForAccessibility(snack.text);
    const timer = setTimeout(() => hide.current(), snack.action ? 6000 : 3500);
    return () => clearTimeout(timer);
  }, [snack]);
  if (!snack) {
    return null;
  }
  return (
    <Appear
      key={snack.id}
      from={24}
      style={[styles.snack, {backgroundColor: theme.snack}]}>
      <Text style={[styles.snackText, {color: theme.onSnack}]}>
        {snack.text}
      </Text>
      {snack.action && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            snack.onAction();
            onHide();
          }}
          style={styles.snackAction}>
          <Text style={[styles.snackActionText, {color: theme.snackAction}]}>
            {snack.action}
          </Text>
        </Pressable>
      )}
    </Appear>
  );
};

const styles = StyleSheet.create({
  title: {fontFamily: DISPLAY, fontSize: 36, lineHeight: 48},
  heading: {fontFamily: DISPLAY, fontSize: 25, lineHeight: 34},
  strong: {fontSize: 16, fontWeight: '600', lineHeight: 22},
  body: {fontSize: 16, lineHeight: 23},
  label: {fontSize: 14, fontWeight: '600', lineHeight: 20},
  small: {fontSize: 14, lineHeight: 20},
  iconButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {borderRadius: 28, borderWidth: 1.5, overflow: 'hidden'},
  buttonInner: {
    minHeight: 54,
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {fontSize: 17, fontWeight: '700', flexShrink: 1},
  chip: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
    borderRadius: 10,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipText: {fontSize: 15, lineHeight: 20, flexShrink: 1},
  field: {
    minHeight: 54,
    borderRadius: 10,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 17,
  },
  sheetRoot: {flex: 1, justifyContent: 'flex-end', alignItems: 'center'},
  sheet: {
    width: '100%',
    maxWidth: 640,
    flexShrink: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 12,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 8,
  },
  sheetBody: {paddingHorizontal: 20, paddingVertical: 8, gap: 14},
  sheetFoot: {paddingHorizontal: 20, paddingTop: 8, flexDirection: 'row', gap: 10},
  fill: {flex: 1},
  shrink: {flexShrink: 1},
  empty: {padding: 24, gap: 12, alignItems: 'center'},
  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {textAlign: 'center'},
  snack: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    right: 16,
    maxWidth: 608,
    minHeight: 54,
    borderRadius: 10,
    paddingLeft: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 6,
  },
  snackText: {flex: 1, fontSize: 15, paddingVertical: 14, paddingRight: 12},
  snackAction: {minHeight: 48, justifyContent: 'center', paddingHorizontal: 16},
  snackActionText: {fontSize: 15, fontWeight: '700'},
});
