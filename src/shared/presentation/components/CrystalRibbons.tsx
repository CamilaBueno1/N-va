import { useEffect, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

export function CrystalRibbons({ variant = 'light' }: { variant?: 'light' | 'welcome' | 'pearl' }) {
  const uid = useId().replace(/[^a-z0-9]/gi, '');
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const glide = useSharedValue(0);

  useEffect(() => {
    if (!focused || reduceMotion) return;
    glide.set(withRepeat(withTiming(1, { duration: 7200, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(glide);
  }, [focused, glide, reduceMotion]);

  const topAnim = useAnimatedStyle(() => ({
    transform: [
      { translateX: (glide.get() - 0.5) * 20 },
      { translateY: glide.get() * 11 },
      { rotate: `${-2 + glide.get() * 4}deg` },
    ],
  }));

  const bottomAnim = useAnimatedStyle(() => ({
    transform: [
      { translateX: (0.5 - glide.get()) * 18 },
      { translateY: (1 - glide.get()) * -11 },
    ],
  }));

  const ribbonA = `${uid}-ribbonA`;
  const ribbonB = `${uid}-ribbonB`;
  const peachGlow = `${uid}-peach`;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.topRibbon, topAnim]}>
        <Svg width="100%" height="100%" viewBox="0 0 390 240" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <Defs>
            <LinearGradient id={ribbonA} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#B8DCFF" stopOpacity="0.48" />
              <Stop offset="0.52" stopColor="#FFFFFF" stopOpacity="0.68" />
              <Stop offset="1" stopColor="#F9BDD2" stopOpacity="0.44" />
            </LinearGradient>
            <LinearGradient id={ribbonB} x1="1" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#C8B4FA" stopOpacity="0.48" />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0.28" />
            </LinearGradient>
          </Defs>
          <Path
            d="M-30 28C56 84 148 18 242 54C320 84 366 36 424 12V132C360 156 292 108 214 82C116 48 44 128 -30 78Z"
            fill={`url(#${ribbonA})`}
            stroke="#FFFFFF"
            strokeOpacity="0.92"
            strokeWidth="1.4"
          />
          <Path
            d="M-24 94C64 134 152 68 258 108C324 132 372 106 420 82"
            fill="none"
            stroke={`url(#${ribbonB})`}
            strokeWidth="2.4"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={[styles.bottomRibbon, variant !== 'light' && styles.welcomeBottom, bottomAnim]}>
        <Svg width="100%" height="100%" viewBox="0 0 390 260" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <Defs>
            <LinearGradient id={peachGlow} x1="0" y1="1" x2="1" y2="0">
              <Stop offset="0" stopColor="#BDE0FF" stopOpacity="0.54" />
              <Stop offset="0.5" stopColor="#E6D2FC" stopOpacity="0.48" />
              <Stop offset="1" stopColor="#FFD3DF" stopOpacity="0.48" />
            </LinearGradient>
          </Defs>
          <Path
            d="M-25 148C56 84 138 192 224 166C306 141 344 74 420 96V275H-25Z"
            fill={`url(#${peachGlow})`}
            stroke="#FFFFFF"
            strokeOpacity="0.92"
            strokeWidth="1.4"
          />
          <Path
            d="M-20 186C74 132 136 218 226 196C304 176 348 124 418 134"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.88"
            strokeWidth="1.4"
          />
          <Circle cx="74" cy="144" r="3" fill="#FFFFFF" fillOpacity="0.95" />
          <Circle cx="292" cy="138" r="3.6" fill="#FFFFFF" fillOpacity="0.92" />
          <Circle cx="188" cy="196" r="2.6" fill="#FFFFFF" fillOpacity="0.95" />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  topRibbon: { position: 'absolute', top: -24, left: -20, right: -20, height: 220, opacity: 0.92 },
  bottomRibbon: { position: 'absolute', bottom: -38, left: -20, right: -20, height: 260, opacity: 0.88 },
  welcomeBottom: { bottom: -10, height: 300, opacity: 0.96 },
});
