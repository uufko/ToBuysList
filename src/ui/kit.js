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
import {useTheme} from './theme';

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

// Ekran değişimini yumuşatır; yerinden oynatmaz.
export const Appear = ({children, style}) => {
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const animation = animate(opacity, 1, 140);
    animation.start();
    return () => animation.stop();
  }, [opacity]);
  return <Animated.View style={[style, {opacity}]}>{children}</Animated.View>;
};

export const Header = ({title, left, children}) => (
  <View style={[styles.header, !left && styles.headerStart]}>
    {left}
    <Txt kind="title" numberOfLines={1} style={styles.fill}>
      {title}
    </Txt>
    {children}
  </View>
);

export const IconButton = ({
  name,
  label,
  onPress,
  color,
  size,
  selected,
  style,
}) => {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : {selected}}
      onPress={onPress}
      android_ripple={{color: theme.line, borderless: true, radius: 24}}
      style={[styles.iconButton, style]}>
      <Icon name={name} size={size} color={color} />
    </Pressable>
  );
};

// quiet: zeminsiz metin düğmesi. dimmed: basılabilir ama henüz eksik bilgi var.
export const Button = ({label, icon, onPress, quiet, dimmed, style}) => {
  const theme = useTheme();
  const color = quiet ? theme.accent : dimmed ? theme.muted : theme.onAccent;
  const backgroundColor = quiet
    ? 'transparent'
    : dimmed
    ? theme.surface
    : theme.accent;
  return (
    <View style={[styles.button, {backgroundColor}, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        android_ripple={{color: quiet ? theme.line : 'rgba(0,0,0,0.12)'}}
        style={styles.buttonInner}>
        {icon && <Icon name={icon} size={20} color={color} />}
        <Text style={[styles.buttonText, {color}]}>{label}</Text>
      </Pressable>
    </View>
  );
};

export const Chip = ({label, selected, onPress, icon, style}) => {
  const theme = useTheme();
  const color = selected ? theme.accent : theme.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{selected: !!selected}}
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={{top: 6, bottom: 6}}
      style={[
        styles.chip,
        {backgroundColor: selected ? theme.tint : theme.surface},
        style,
      ]}>
      {icon && <Icon name={icon} size={16} color={color} />}
      <Text numberOfLines={1} style={[styles.chipText, {color}]}>
        {label}
      </Text>
    </Pressable>
  );
};

export const Segmented = ({options, value, onChange}) => {
  const theme = useTheme();
  return (
    <View style={[styles.segments, {backgroundColor: theme.surface}]}>
      {options.map(([key, label]) => {
        const selected = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityState={{checked: selected}}
            accessibilityLabel={label}
            onPress={() => onChange(key)}
            style={[
              styles.segment,
              selected && {backgroundColor: theme.raised},
            ]}>
            <Text
              numberOfLines={1}
              style={[
                styles.chipText,
                {color: selected ? theme.ink : theme.muted},
              ]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

// Sayfa içi işlem satırı (paylaş, çoğalt, favori…).
export const ActionRow = ({icon, label, onPress, color}) => {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{color: theme.line}}
      onPress={onPress}
      style={styles.action}>
      <Icon name={icon} size={22} color={color ?? theme.muted} />
      <Txt style={styles.fill}>{label}</Txt>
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
          backgroundColor: theme.surface,
          borderColor: focused ? theme.accent : theme.surface,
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
            {backgroundColor: theme.sheet, paddingBottom: insets.bottom + 12},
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
      <Icon name={icon} size={32} color={theme.muted} />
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
  title: {fontSize: 22, fontWeight: '700', lineHeight: 28},
  heading: {fontSize: 18, fontWeight: '600', lineHeight: 24},
  strong: {fontSize: 17, fontWeight: '500', lineHeight: 23},
  body: {fontSize: 16, lineHeight: 23},
  label: {fontSize: 14, fontWeight: '500', lineHeight: 20},
  small: {fontSize: 14, lineHeight: 20},
  header: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    height: 56,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerStart: {paddingLeft: 20},
  iconButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {borderRadius: 12, overflow: 'hidden'},
  buttonInner: {
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {fontSize: 16, fontWeight: '600', flexShrink: 1},
  chip: {
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipText: {fontSize: 15, lineHeight: 20, flexShrink: 1},
  segments: {flexDirection: 'row', borderRadius: 10, padding: 3},
  segment: {
    flex: 1,
    minHeight: 42,
    paddingHorizontal: 6,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  action: {
    minHeight: 52,
    marginHorizontal: -20,
    paddingHorizontal: 20,
    gap: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  field: {
    minHeight: 50,
    borderRadius: 10,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
  },
  sheetRoot: {flex: 1, justifyContent: 'flex-end', alignItems: 'center'},
  sheet: {
    width: '100%',
    maxWidth: 640,
    flexShrink: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 8,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 8,
  },
  sheetBody: {paddingHorizontal: 20, paddingVertical: 8, gap: 12},
  sheetFoot: {
    paddingHorizontal: 20,
    paddingTop: 8,
    flexDirection: 'row',
    gap: 8,
  },
  fill: {flex: 1},
  shrink: {flexShrink: 1},
  empty: {padding: 32, paddingTop: 72, gap: 8, alignItems: 'center'},
  center: {textAlign: 'center'},
  snack: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    right: 16,
    maxWidth: 608,
    minHeight: 50,
    borderRadius: 10,
    paddingLeft: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  snackText: {flex: 1, fontSize: 15, paddingVertical: 14, paddingRight: 12},
  snackAction: {minHeight: 48, justifyContent: 'center', paddingHorizontal: 16},
  snackActionText: {fontSize: 15, fontWeight: '600'},
});
