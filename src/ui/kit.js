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
import {BOLD, MEDIUM, REGULAR, SEMIBOLD, useTheme} from './theme';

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

export const Icon = ({name, size = 24, color, weight = 1.8}) => {
  const theme = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={ICONS[name]}
        fill="none"
        stroke={color ?? theme.ink}
        strokeWidth={name === 'more' ? 3.6 : weight}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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

export const Header = ({title, left, children}) => {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.header,
        !left && styles.headerStart,
        {paddingTop: Math.max(insets.top, 48)},
      ]}>
      {left}
      <Txt kind="title" style={styles.fill}>
        {title}
      </Txt>
      {children}
    </View>
  );
};

export const IconButton = ({
  name,
  label,
  onPress,
  color,
  size,
  weight,
  style,
}) => {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      android_ripple={{color: theme.field, borderless: true, radius: 24}}
      style={[styles.iconButton, style]}>
      <Icon name={name} size={size} color={color} weight={weight} />
    </Pressable>
  );
};

// quiet: zeminsiz metin düğmesi. dimmed: basılabilir ama henüz eksik bilgi var.
export const Button = ({label, onPress, quiet, dimmed, style}) => {
  const theme = useTheme();
  const color = quiet ? theme.ink : dimmed ? theme.muted : theme.onPrimary;
  const backgroundColor = quiet
    ? 'transparent'
    : dimmed
    ? theme.field
    : theme.primary;
  return (
    <View style={[styles.button, {backgroundColor}, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        android_ripple={{color: quiet ? theme.field : 'rgba(128,128,128,0.3)'}}
        style={styles.buttonInner}>
        <Text style={[styles.buttonText, {color}]}>{label}</Text>
      </Pressable>
    </View>
  );
};

// Zeminsiz, 16'lık metin düğmesi.
export const Link = ({label, onPress, color, style}) => {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.link, style]}>
      <Text style={[styles.linkText, {color: color ?? theme.ink}]}>
        {label}
      </Text>
    </Pressable>
  );
};

export const Chip = ({label, selected, onPress, style}) => {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{selected: !!selected}}
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.chip,
        {backgroundColor: selected ? theme.primary : theme.field},
        style,
      ]}>
      <Text
        style={[
          styles.chipText,
          {color: selected ? theme.onPrimary : theme.ink},
        ]}>
        {label}
      </Text>
    </Pressable>
  );
};

export const Segmented = ({options, value, onChange}) => {
  const theme = useTheme();
  return (
    <View style={styles.segments}>
      {options.map(([key, label]) => {
        const selected = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityState={{checked: selected}}
            accessibilityLabel={label}
            onPress={() => onChange(key)}
            style={styles.segment}>
            <Text
              style={[
                styles.segmentText,
                selected && styles.selectedText,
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
      android_ripple={{color: theme.field}}
      onPress={onPress}
      style={styles.action}>
      <Icon name={icon} color={color ?? theme.muted} />
      <Txt style={styles.fill}>{label}</Txt>
    </Pressable>
  );
};

export const Field = React.forwardRef(({style, ...props}, ref) => {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      disableFullscreenUI
      ref={ref}
      placeholderTextColor={theme.muted}
      selectionColor={theme.ring}
      cursorColor={theme.ink}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[
        styles.field,
        {
          color: theme.ink,
          backgroundColor: theme.field,
          borderColor: focused ? theme.ink : theme.field,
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
            {backgroundColor: theme.bg, paddingBottom: insets.bottom + 12},
          ]}>
          <View style={styles.sheetHead}>
            <Txt kind="title" style={styles.fill}>
              {title}
            </Txt>
            <IconButton
              name="close"
              label="Kapat"
              color={theme.muted}
              weight={2}
              onPress={onClose}
            />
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
      {icon && <Icon name={icon} size={32} color={theme.muted} />}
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
      style={[styles.snack, {backgroundColor: theme.primary}]}>
      <Text style={[styles.snackText, {color: theme.onPrimary}]}>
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
          <Text style={[styles.snackActionText, {color: theme.onPrimary}]}>
            {snack.action}
          </Text>
        </Pressable>
      )}
    </Appear>
  );
};

const styles = StyleSheet.create({
  title: {
    fontFamily: SEMIBOLD,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -1.08,
  },
  heading: {
    fontFamily: SEMIBOLD,
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: -0.33,
  },
  strong: {fontFamily: SEMIBOLD, fontSize: 19, lineHeight: 26},
  body: {fontFamily: REGULAR, fontSize: 17, lineHeight: 25},
  label: {fontFamily: SEMIBOLD, fontSize: 16, lineHeight: 22},
  small: {fontFamily: REGULAR, fontSize: 16, lineHeight: 22},
  header: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerStart: {paddingLeft: 24},
  iconButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {borderRadius: 30, overflow: 'hidden'},
  buttonInner: {
    minHeight: 60,
    paddingHorizontal: 24,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: SEMIBOLD,
    fontSize: 18,
    lineHeight: 25,
    textAlign: 'center',
  },
  link: {minHeight: 44, justifyContent: 'center', paddingHorizontal: 16},
  linkText: {
    fontFamily: SEMIBOLD,
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 22,
    justifyContent: 'center',
  },
  chipText: {fontFamily: MEDIUM, fontSize: 16, lineHeight: 22},
  segments: {flexDirection: 'row', flexWrap: 'wrap', columnGap: 24},
  segment: {minHeight: 44, justifyContent: 'center'},
  segmentText: {fontFamily: MEDIUM, fontSize: 17, lineHeight: 24},
  selectedText: {fontFamily: BOLD},
  action: {
    minHeight: 56,
    marginHorizontal: -24,
    paddingHorizontal: 24,
    gap: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  field: {
    minHeight: 56,
    borderRadius: 28,
    borderWidth: 2,
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontFamily: MEDIUM,
    fontSize: 17,
  },
  sheetRoot: {flex: 1, justifyContent: 'flex-end', alignItems: 'center'},
  sheet: {
    width: '100%',
    maxWidth: 640,
    flexShrink: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 20,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingLeft: 24,
    paddingRight: 12,
    paddingBottom: 12,
  },
  sheetBody: {paddingHorizontal: 24, paddingVertical: 8, gap: 14},
  sheetFoot: {
    paddingHorizontal: 24,
    paddingTop: 12,
    flexDirection: 'row',
    gap: 8,
  },
  fill: {flex: 1},
  shrink: {flexShrink: 1},
  empty: {padding: 24, paddingTop: 72, gap: 10, alignItems: 'center'},
  center: {textAlign: 'center'},
  snack: {
    position: 'absolute',
    bottom: 0,
    left: 16,
    right: 16,
    maxWidth: 608,
    minHeight: 56,
    borderRadius: 28,
    paddingLeft: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  snackText: {
    flex: 1,
    fontFamily: REGULAR,
    fontSize: 16,
    lineHeight: 22,
    paddingVertical: 14,
    paddingRight: 12,
  },
  snackAction: {minHeight: 48, justifyContent: 'center', paddingHorizontal: 24},
  snackActionText: {fontFamily: BOLD, fontSize: 16},
});
