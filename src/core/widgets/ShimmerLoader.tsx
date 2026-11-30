import React, { useEffect } from 'react';
import { type DimensionValue, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { glassTokens, motionTokens, useNuvaTheme } from '../theme';

interface ShimmerLoaderProps {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export function ShimmerLoader({
  width = '100%',
  height = 20,
  borderRadius = glassTokens.radii.xs,
  style,
}: ShimmerLoaderProps) {
  const { palette } = useNuvaTheme();
  const reduceMotion = useReducedMotion();
  const sweep = useSharedValue(-160);

  useEffect(() => {
    if (reduceMotion) return;
    sweep.set(-160);
    sweep.set(
      withRepeat(
        withTiming(320, { duration: 1200, easing: motionTokens.easeOutCubic }),
        -1,
        false,
      ),
    );
    return () => cancelAnimation(sweep);
  }, [reduceMotion, sweep]);

  const sweepStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sweep.get() }],
  }));

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.base,
        {
          width,
          height,
          borderRadius,
          backgroundColor: palette.shimmerBase,
          borderColor: palette.borderGradient[0],
        },
        style,
      ]}
    >
      {!reduceMotion ? (
        <Animated.View pointerEvents="none" style={[styles.beam, sweepStyle]}>
          <LinearGradient
            colors={palette.shimmerHighlight}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

export function ProductShimmerCard({ style }: { style?: StyleProp<ViewStyle> }) {
  const { palette } = useNuvaTheme();
  return (
    <View
      style={[
        styles.productSkeleton,
        palette.shadowCard,
        {
          backgroundColor: palette.glassSimulated,
          borderColor: palette.borderGradient[0],
        },
        style,
      ]}
    >
      <ShimmerLoader height={144} borderRadius={20} />
      <ShimmerLoader width="76%" height={14} borderRadius={8} />
      <ShimmerLoader width="46%" height={16} borderRadius={8} />
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  beam: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 140,
  },
  productSkeleton: {
    borderRadius: glassTokens.radii.card,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
});
