import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useIsFocused } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { aurora, colors, pearlGlass, shadows } from '../theme/theme';

export function AnimatedButton({
  label,
  onPress,
  style,
  textStyle,
  disabled,
  leading,
  trailing,
  accentGradient = pearlGlass.accentFill,
  variant = 'primary',
}: {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  accentGradient?: readonly [string, string, ...string[]];
  leading?: ReactNode;
  trailing?: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'cream' | 'solid' | 'accent';
}) {
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const sheen = useSharedValue(-140);

  const isAccent = variant === 'accent';
  const hasSheen = isAccent || variant === 'primary' || variant === 'cream' || variant === 'solid';

  useEffect(() => {
    if (!focused || reduceMotion || disabled || !hasSheen) {
      cancelAnimation(sheen);
      return;
    }
    sheen.set(-140);
    sheen.set(
      withRepeat(
        withSequence(
          withDelay(2200, withTiming(380, { duration: 950, easing: Easing.inOut(Easing.cubic) })),
          withTiming(-140, { duration: 0 }),
        ),
        -1,
        false,
      ),
    );
    return () => cancelAnimation(sheen);
  }, [disabled, focused, hasSheen, reduceMotion, sheen]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const sheenStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sheen.get() }, { skewX: '-22deg' }],
  }));
  const spring = { damping: 16, stiffness: 300, reduceMotion: ReduceMotion.System };

  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const isOutline = variant === 'outline';
  const isDanger = variant === 'danger';
  const isCream = variant === 'cream';

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPressIn={() => {
          scale.set(withSpring(0.96, spring));
          void Haptics.selectionAsync().catch(() => undefined);
        }}
        onPressOut={() => scale.set(withSpring(1, spring))}
        onPress={onPress}
        style={[
          styles.button,
          isPrimary && !disabled && shadows.glow,
          isSecondary && styles.secondary,
          isAccent && styles.accent,
          isOutline && styles.outline,
          isDanger && styles.danger,
          isCream && [styles.cream, shadows.glass],
          style,
          disabled && styles.disabled,
        ]}
      >
        {!disabled && (isPrimary || isAccent) && (
          <LinearGradient
            pointerEvents="none"
            colors={isAccent ? accentGradient : aurora.actionRich}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0.85 }}
            style={StyleSheet.absoluteFill}
          />
        )}
        {!disabled && isCream && (
          <LinearGradient
            pointerEvents="none"
            colors={['#FFF8EE', '#FCE8D5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        )}
        {!disabled && hasSheen && (
          <Animated.View pointerEvents="none" style={[styles.sheenWrap, sheenStyle]}>
            <LinearGradient
              colors={
                isCream
                  ? ['rgba(255,255,255,0)', 'rgba(255,255,255,0.72)', 'rgba(255,255,255,0)']
                  : ['rgba(255,255,255,0)', 'rgba(255,241,222,0.34)', 'rgba(255,255,255,0)']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        )}
        {leading && <View style={styles.icon}>{leading}</View>}
        <Text
          style={[
            styles.label,
            (isSecondary || isCream) && styles.labelDark,
            isOutline && styles.labelOutline,
            isDanger && styles.labelDanger,
            isAccent && styles.labelAccent,
            textStyle,
          ]}
        >
          {label}
        </Text>
        {trailing && <View style={styles.icon}>{trailing}</View>}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: 28,
    backgroundColor: colors.action,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 22,
  },
  accent: { backgroundColor: pearlGlass.accent, borderRadius: pearlGlass.radii.pill },
  secondary: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  cream: {
    backgroundColor: '#FFF4E6',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
  },
  outline: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1.2,
    borderColor: pearlGlass.border,
  },
  danger: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(179, 67, 94, 0.24)',
  },
  disabled: { backgroundColor: '#9987A8', opacity: 0.72 },
  sheenWrap: { position: 'absolute', top: -10, bottom: -10, width: 92 },
  icon: { zIndex: 1 },
  label: { color: '#FFF', fontFamily: 'Manrope_800ExtraBold', fontSize: 15, letterSpacing: 0.1 },
  labelAccent: { color: pearlGlass.ink },
  labelDark: { color: colors.plum },
  labelOutline: { color: pearlGlass.text },
  labelDanger: { color: colors.error },
});
