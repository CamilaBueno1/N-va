import React, { type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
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

export type GlassTint = 'neutral' | 'client' | 'seller';

export interface GlassCardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  /** True uses BlurView (max 3 per screen); false uses sculpted simulated crystal for lists/grids */
  blur?: boolean;
  tint?: GlassTint;
  variant?: 'card' | 'container';
  radius?: number;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityRole?: 'button' | 'link' | 'radio' | 'summary';
  accessibilityState?: { selected?: boolean; checked?: boolean; disabled?: boolean };
}

export function GlassCard({
  children,
  style,
  contentStyle,
  blur = false,
  tint = 'neutral',
  variant = 'card',
  radius,
  onPress,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole = 'button',
  accessibilityState,
}: GlassCardProps) {
  const { palette } = useNuvaTheme();
  const scale = useSharedValue(1);
  const highlight = useSharedValue(0);

  const resolvedRadius =
    radius ?? (variant === 'container' ? glassTokens.radii.container : glassTokens.radii.card);
  const innerRadius = Math.max(0, resolvedRadius - 2);
  const bevelRadius = Math.max(0, resolvedRadius - 5);

  const animatedWrap = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const pressRimStyle = useAnimatedStyle(() => ({
    opacity: highlight.get(),
  }));

  const shadowStyle =
    tint === 'client'
      ? palette.shadowClient
      : tint === 'seller'
        ? palette.shadowSeller
        : palette.shadowCard;

  const outerBorderColors =
    tint === 'client'
      ? ([palette.outerRim, palette.roleClientBorder] as const)
      : tint === 'seller'
        ? ([palette.outerRim, palette.roleSellerBorder] as const)
        : palette.borderGradient;

  const cardSurface = (
    <View
      style={[
        styles.outer,
        shadowStyle,
        {
          borderRadius: resolvedRadius,
          backgroundColor: palette.outerRim,
        },
        style,
      ]}
    >
      <LinearGradient
        pointerEvents="none"
        colors={outerBorderColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFill, { borderRadius: resolvedRadius }]}
      />

      {onPress ? (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: resolvedRadius,
              borderWidth: 1.5,
              borderColor:
                tint === 'client'
                  ? palette.roleClient
                  : tint === 'seller'
                    ? palette.roleSeller
                    : palette.focusBorder,
            },
            pressRimStyle,
          ]}
        />
      ) : null}

      <View
        style={[
          styles.inner,
          {
            borderRadius: innerRadius,
            backgroundColor: blur ? palette.glassFill : palette.glassSimulated,
          },
          contentStyle,
        ]}
      >
        {blur && Platform.OS !== 'android' ? (
          <BlurView
            pointerEvents="none"
            intensity={glassTokens.blurIntensity}
            tint={palette.isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ) : null}

        {tint === 'client' ? (
          <LinearGradient
            pointerEvents="none"
            colors={palette.roleClientCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        ) : tint === 'seller' ? (
          <LinearGradient
            pointerEvents="none"
            colors={palette.roleSellerCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        ) : null}

        {/* Double-bevel inner luminous crystal rim matching reference image */}
        <View
          pointerEvents="none"
          style={[
            styles.innerBevel,
            {
              borderRadius: bevelRadius,
              borderColor: palette.innerBevel,
            },
          ]}
        />

        <LinearGradient
          pointerEvents="none"
          colors={palette.specular}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.75, y: 0.5 }}
          style={[styles.specular, { borderTopLeftRadius: innerRadius, borderTopRightRadius: innerRadius }]}
        />

        {children}
      </View>
    </View>
  );

  if (!onPress) {
    return cardSurface;
  }

  return (
    <Pressable
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, ...accessibilityState }}
      onPress={onPress}
      onPressIn={() => {
        scale.set(
          withTiming(motionTokens.pressScale, {
            duration: 110,
            easing: motionTokens.easeOutCubic,
            reduceMotion: ReduceMotion.System,
          }),
        );
        highlight.set(withTiming(0.85, { duration: 130, reduceMotion: ReduceMotion.System }));
      }}
      onPressOut={() => {
        scale.set(
          withSpring(1, {
            ...motionTokens.springSnappy,
            reduceMotion: ReduceMotion.System,
          }),
        );
        highlight.set(withTiming(0, { duration: 220, reduceMotion: ReduceMotion.System }));
      }}
    >
      <Animated.View style={animatedWrap}>{cardSurface}</Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: {
    padding: 1.6,
  },
  inner: {
    overflow: 'hidden',
  },
  innerBevel: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderWidth: 1,
  },
  specular: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 26,
  },
});
