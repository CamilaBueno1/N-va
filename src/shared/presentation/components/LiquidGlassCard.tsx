import { useEffect, type ReactNode } from 'react';
import { Platform, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from 'expo-router';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { pearlGlass, radius } from '../theme/theme';

const fills = {
  default: 'rgba(255,255,255,0.58)',
  frosted: 'rgba(255,255,255,0.68)',
  tinted: 'rgba(255,232,242,0.64)',
  opal: 'rgba(226,239,255,0.66)',
  neutral: 'rgba(255,255,255,0.64)',
} as const;

/** Superficie Crystal Liquid Glass con desenfoque esmerilado, doble borde especular y reflejo iridiscente. */
export function LiquidGlassCard({
  children,
  style,
  dark = false,
  variant = 'default',
  edgeGlow,
  animatedEdge,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  dark?: boolean;
  variant?: 'default' | 'frosted' | 'tinted' | 'opal' | 'neutral';
  edgeGlow?: boolean;
  animatedEdge?: boolean;
}) {
  const showEdgeGlow = edgeGlow ?? animatedEdge ?? true;
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const shimmer = useSharedValue(-130);
  const kind = dark ? 'default' : variant;

  useEffect(() => {
    if (!focused || reduceMotion || !showEdgeGlow) {
      cancelAnimation(shimmer);
      return;
    }
    shimmer.set(-130);
    shimmer.set(
      withRepeat(
        withSequence(
          withDelay(2100, withTiming(480, { duration: 1450, easing: Easing.inOut(Easing.cubic) })),
          withTiming(-130, { duration: 0 }),
        ),
        -1,
        false,
      ),
    );
    return () => cancelAnimation(shimmer);
  }, [focused, reduceMotion, shimmer, showEdgeGlow]);

  const edgeAnim = useAnimatedStyle(() => ({ transform: [{ translateX: shimmer.get() }] }));

  return (
    <View style={[styles.card, { backgroundColor: fills[kind] }, pearlGlass.shadow, style]}>
      {Platform.OS === 'ios' && (
        <BlurView pointerEvents="none" intensity={50} tint="light" style={StyleSheet.absoluteFill} />
      )}
      <LinearGradient
        pointerEvents="none"
        colors={pearlGlass.glassHighlight}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={styles.innerCrystalRim} />
      <View pointerEvents="none" style={styles.specularTop} />
      <View pointerEvents="none" style={styles.refractionBottom} />
      {showEdgeGlow && (
        <Animated.View pointerEvents="none" style={[styles.edgeReflection, edgeAnim]}>
          <LinearGradient
            colors={['rgba(255,255,255,0)', '#FFFFFF', 'rgba(255,220,236,0.9)', 'rgba(255,255,255,0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1.4,
    borderColor: 'rgba(255,255,255,0.96)',
    overflow: 'hidden',
  },
  innerCrystalRim: {
    position: 'absolute',
    top: 1,
    left: 1,
    right: 1,
    bottom: 1,
    borderRadius: radius.lg - 1,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.52)',
  },
  specularTop: {
    position: 'absolute',
    top: 0,
    left: 14,
    right: 14,
    height: 1.5,
    backgroundColor: '#FFFFFF',
  },
  refractionBottom: {
    position: 'absolute',
    bottom: 0,
    left: 18,
    right: 18,
    height: 1,
    backgroundColor: 'rgba(182, 214, 252, 0.55)',
  },
  edgeReflection: { position: 'absolute', top: 0, width: 120, height: 2.5 },
});
