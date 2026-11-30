import React, { type ReactNode } from 'react';
import { Platform, Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { glassTokens, motionTokens, useNuvaTheme } from '../theme';

interface GlassIconButtonProps {
  icon: ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
  accessibilityState?: { selected?: boolean; checked?: boolean; expanded?: boolean; disabled?: boolean };
  active?: boolean;
  blur?: boolean;
  round?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function GlassIconButton({
  icon,
  onPress,
  accessibilityLabel,
  accessibilityState,
  active = false,
  blur = false,
  round = false,
  disabled = false,
  style,
}: GlassIconButtonProps) {
  const { palette } = useNuvaTheme();
  const scale = useSharedValue(1);
  const borderRadius = round ? glassTokens.radii.pill : glassTokens.radii.iconButton;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <Pressable
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, ...accessibilityState }}
      hitSlop={4}
      onPress={onPress}
      onPressIn={() => {
        scale.set(
          withTiming(motionTokens.pressScale, {
            duration: 110,
            easing: motionTokens.easeOutCubic,
            reduceMotion: ReduceMotion.System,
          }),
        );
      }}
      onPressOut={() => {
        scale.set(
          withSpring(1, {
            ...motionTokens.springSnappy,
            reduceMotion: ReduceMotion.System,
          }),
        );
      }}
      style={style}
    >
      <Animated.View
        style={[
          styles.outer,
          active ? palette.shadowViolet : palette.shadowCard,
          {
            borderRadius,
            backgroundColor: palette.violetHairline,
          },
          animatedStyle,
        ]}
      >
        <LinearGradient
          pointerEvents="none"
          colors={active ? palette.accentGradient : palette.borderGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius }]}
        />
        <View
          style={[
            styles.inner,
            {
              borderRadius: borderRadius - 1,
              backgroundColor: active
                ? 'transparent'
                : blur
                  ? palette.glassFill
                  : palette.glassFillStrong,
            },
          ]}
        >
          {!active && blur && Platform.OS !== 'android' ? (
            <BlurView
              pointerEvents="none"
              intensity={glassTokens.blurIntensity}
              tint={palette.isDark ? 'dark' : 'light'}
              style={StyleSheet.absoluteFill}
            />
          ) : null}
          {active ? (
            <LinearGradient
              pointerEvents="none"
              colors={palette.accentGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          ) : null}
          {icon}
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: glassTokens.touchMin,
    height: glassTokens.touchMin,
    padding: 1,
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
