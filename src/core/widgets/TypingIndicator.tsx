import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { glassTokens, motionTokens, typographyTokens, useNuvaTheme } from '../theme';

function WaveDot({ delayMs, color }: { delayMs: number; color: string }) {
  const reduceMotion = useReducedMotion();
  const y = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    y.set(
      withDelay(
        delayMs,
        withRepeat(
          withSequence(
            withTiming(-4, { duration: 280, easing: motionTokens.easeOutCubic }),
            withTiming(0, { duration: 280, easing: motionTokens.easeInOutSine }),
          ),
          -1,
          false,
        ),
      ),
    );
    return () => cancelAnimation(y);
  }, [delayMs, reduceMotion, y]);

  const anim = useAnimatedStyle(() => ({
    transform: [{ translateY: y.get() }],
  }));

  return <Animated.View style={[styles.dot, { backgroundColor: color }, anim]} />;
}

export function TypingIndicator({ label = 'escribiendo…' }: { label?: string }) {
  const { palette } = useNuvaTheme();

  return (
    <Animated.View
      entering={FadeIn.duration(motionTokens.fastMs).reduceMotion(ReduceMotion.System)}
      accessibilityLiveRegion="polite"
      accessibilityLabel={label}
      style={[
        styles.pill,
        palette.shadowCard,
        {
          backgroundColor: palette.glassSimulated,
          borderColor: palette.borderGradient[0],
        },
      ]}
    >
      <View style={styles.dots}>
        <WaveDot delayMs={0} color={palette.accent} />
        <WaveDot delayMs={110} color={palette.accent} />
        <WaveDot delayMs={220} color={palette.accent} />
      </View>
      <Text style={[styles.text, { color: palette.secondary }]}>{label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
    marginBottom: 8,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: typographyTokens.scale.chat,
  },
});
