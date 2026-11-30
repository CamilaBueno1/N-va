import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

export function GlassLights() {
  const focused = useIsFocused();
  const reduced = useReducedMotion();
  const phase = useSharedValue(0);

  useEffect(() => {
    if (!focused || reduced) return;
    phase.set(withRepeat(withTiming(1, { duration: 4600, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(phase);
  }, [focused, phase, reduced]);

  const corner = useAnimatedStyle(() => ({ opacity: .39 + phase.get() * .40, transform: [{ translateX: phase.get() * -23 }] }));
  const reflection = useAnimatedStyle(() => ({ opacity: .35 + phase.get() * .45, transform: [{ translateX: phase.get() * 28 }] }));

  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.orbit, corner]}>
        <LinearGradient colors={['rgba(255,215,193,.80)', 'rgba(232,209,249,.40)', 'rgba(231,204,251,0)']} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[styles.glint, reflection]}>
        <LinearGradient colors={['rgba(255,255,255,0)', '#FFFFFF', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  orbit: { position: 'absolute', top: -35, right: -47, width: 137, height: 94, overflow: 'hidden', borderRadius: 60, borderColor: 'rgba(255,255,255,.76)', borderWidth: 1 },
  glint: { position: 'absolute', height: 2, top: 0, left: 14, width: '45%' },
});
