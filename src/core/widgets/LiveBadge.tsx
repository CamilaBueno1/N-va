import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { motionTokens, typographyTokens, useNuvaTheme } from '../theme';

interface LiveBadgeProps {
  label?: string;
  active?: boolean;
  tone?: 'online' | 'connecting' | 'offline';
}

export function LiveBadge({
  label = 'En línea',
  active = true,
  tone = 'online',
}: LiveBadgeProps) {
  const { palette } = useNuvaTheme();
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (!focused || reduceMotion || !active) {
      cancelAnimation(pulse);
      pulse.set(0);
      return;
    }
    pulse.set(
      withRepeat(
        withTiming(1, { duration: 1500, easing: motionTokens.easeInOutSine }),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(pulse);
  }, [active, focused, pulse, reduceMotion]);

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.get() * 0.9 }],
    opacity: active ? 0.45 * (1 - pulse.get() * 0.7) : 0,
  }));

  const dotColor =
    tone === 'online'
      ? palette.online
      : tone === 'connecting'
        ? palette.accent
        : palette.error;

  return (
    <View style={styles.row} accessibilityLabel={label}>
      <View style={styles.dotWrap}>
        <Animated.View
          pointerEvents="none"
          style={[styles.halo, { backgroundColor: dotColor }, haloStyle]}
        />
        <View style={[styles.dot, { backgroundColor: dotColor }]} />
      </View>
      <Text numberOfLines={1} style={[styles.label, { color: palette.secondary }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dotWrap: {
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  label: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: typographyTokens.scale.caption,
  },
});
