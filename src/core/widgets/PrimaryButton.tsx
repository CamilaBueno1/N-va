import React, { type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { glassTokens, motionTokens, spacingTokens, typographyTokens, useNuvaTheme } from '../theme';

export interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  variant?: 'primary' | 'crystal' | 'boutique' | 'client' | 'seller' | 'glass' | 'danger';
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function PrimaryButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  leading,
  trailing,
  variant = 'primary',
  accessibilityLabel,
  style,
}: PrimaryButtonProps) {
  const { palette } = useNuvaTheme();
  const scale = useSharedValue(1);
  const isDisabled = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const isRoleButton = variant === 'client' || variant === 'seller';
  const isFilled = variant === 'primary' || isRoleButton;
  const isCrystal = variant === 'crystal' || variant === 'glass' || variant === 'boutique';
  const isDanger = variant === 'danger';

  const fillGradient =
    variant === 'client'
      ? palette.roleClientCard
      : variant === 'seller'
        ? palette.roleSellerCard
        : palette.accentGradient;

  const shadow =
    variant === 'client'
      ? palette.shadowClient
      : variant === 'seller'
        ? palette.shadowSeller
        : isFilled
          ? palette.shadowViolet
          : palette.shadowCard;

  const textColor = variant === 'client'
    ? palette.roleClientText
    : variant === 'seller'
      ? palette.roleSellerText
      : variant === 'primary'
        ? palette.inkOnAccent
        : isDanger
          ? palette.errorText
          : palette.ink;

  return (
    <Pressable
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
        onPress();
      }}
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
          shadow,
          {
            backgroundColor: isCrystal ? palette.outerRim : 'transparent',
          },
          disabled && !loading && styles.disabled,
          animatedStyle,
        ]}
      >
        {isCrystal ? (
          <LinearGradient
            pointerEvents="none"
            colors={palette.borderGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFill, { borderRadius: glassTokens.radii.pill }]}
          />
        ) : null}

        <View
          style={[
            styles.button,
            isRoleButton && { backgroundColor: palette.glassSimulated },
            isDanger && {
              backgroundColor: palette.errorSoft,
              borderWidth: 1.5,
              borderColor: 'rgba(214, 61, 73, 0.30)',
            },
          ]}
        >
          {isFilled ? (
            <>
              <LinearGradient
                pointerEvents="none"
                colors={fillGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View pointerEvents="none" style={styles.filledInnerBevel} />
            </>
          ) : null}

          {isCrystal ? (
            <>
              <LinearGradient
                pointerEvents="none"
                colors={variant === 'boutique' && !palette.isDark
                  ? ['#FCF4E7', '#EDDDC7', '#DFC8AA']
                  : palette.crystalPillGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View
                pointerEvents="none"
                style={[styles.crystalInnerBevel, { borderColor: palette.innerBevel }]}
              />
            </>
          ) : null}

          {loading ? (
            <View style={styles.content}>
              <ActivityIndicator size="small" color={textColor} />
              <Text style={[styles.label, { color: textColor }]}>{label}</Text>
            </View>
          ) : (
            <View style={styles.content}>
              {leading}
              <Text numberOfLines={1} style={[styles.label, { color: textColor }]}>
                {label}
              </Text>
              {trailing}
            </View>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: glassTokens.radii.pill,
    padding: 1.8,
  },
  button: {
    minHeight: 54,
    borderRadius: glassTokens.radii.pill,
    paddingHorizontal: spacingTokens.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  filledInnerBevel: {
    position: 'absolute',
    top: 3,
    left: 4,
    right: 4,
    bottom: 3,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
  },
  crystalInnerBevel: {
    position: 'absolute',
    top: 3,
    left: 4,
    right: 4,
    bottom: 3,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacingTokens.xs,
  },
  label: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: typographyTokens.scale.body,
    lineHeight: typographyTokens.lineHeight.body,
  },
  disabled: {
    opacity: 0.5,
  },
});
