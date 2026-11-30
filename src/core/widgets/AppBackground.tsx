import React, { type ReactNode, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useIsFocused } from 'expo-router';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { motionTokens, useNuvaTheme } from '../theme';

interface AppBackgroundProps {
  children: ReactNode;
  boutique?: boolean;
}

export function AppBackground({ children, boutique = false }: AppBackgroundProps) {
  const { palette } = useNuvaTheme();
  const pearlGlass = boutique && !palette.isDark;
  const background = pearlGlass
    ? (['#FFFFFF', '#F6F8F9', '#E4EBF1'] as const)
    : palette.background;
  const upperLight = pearlGlass ? '#FFFFFF' : palette.blobRose;
  const upperEdge = pearlGlass ? '#EDF2F7' : palette.blobLavender;
  const lowerLight = pearlGlass ? '#CFDCE7' : palette.blobIce;
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const drift = useSharedValue(0);

  useEffect(() => {
    if (!focused || reduceMotion) {
      cancelAnimation(drift);
      return;
    }
    drift.set(
      withRepeat(
        withTiming(1, {
          duration: motionTokens.blobLoopMs,
          easing: motionTokens.easeInOutSine,
        }),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(drift);
  }, [drift, focused, reduceMotion]);

  const topBlobStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: -20 * drift.get() },
      { translateY: 20 * drift.get() },
      { scale: 1 + 0.05 * drift.get() },
    ],
  }));

  const bottomBlobStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: 22 * drift.get() },
      { translateY: -18 * drift.get() },
      { scale: 1.04 - 0.04 * drift.get() },
    ],
  }));

  return (
    <View style={[styles.root, { backgroundColor: background[0] }]}>
      <StatusBar style={palette.isDark ? 'light' : 'dark'} />
      <View
        pointerEvents="none"
        collapsable={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.decoration}
      >
        <LinearGradient
          colors={background}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <Animated.View style={[styles.topRightBlob, topBlobStyle]}>
          <Svg width="100%" height="100%" viewBox="0 0 400 400">
            <Defs>
              <RadialGradient id="nuvaPearlRose" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0%" stopColor={upperLight} stopOpacity={pearlGlass ? 0.9 : 0.62} />
                <Stop offset="55%" stopColor={upperEdge} stopOpacity="0.30" />
                <Stop offset="100%" stopColor={upperEdge} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="400" height="400" fill="url(#nuvaPearlRose)" />
          </Svg>
        </Animated.View>

        <Animated.View style={[styles.bottomLeftBlob, bottomBlobStyle]}>
          <Svg width="100%" height="100%" viewBox="0 0 420 420">
            <Defs>
              <RadialGradient id="nuvaPearlIce" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0%" stopColor={lowerLight} stopOpacity="0.65" />
                <Stop offset="58%" stopColor={lowerLight} stopOpacity="0.24" />
                <Stop offset="100%" stopColor={lowerLight} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="420" height="420" fill="url(#nuvaPearlIce)" />
          </Svg>
        </Animated.View>
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  decoration: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  topRightBlob: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 390,
    height: 390,
  },
  bottomLeftBlob: {
    position: 'absolute',
    bottom: -110,
    left: -110,
    width: 410,
    height: 410,
  },
});
