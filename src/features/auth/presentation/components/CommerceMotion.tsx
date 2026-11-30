import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRightLeft, LockKeyhole, MessageCircle, ShoppingBag } from 'lucide-react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { colors } from '../../../../shared/presentation/theme/theme';

export function CommerceMotion({ recovery = false }: { recovery?: boolean }) {
  const focused = useIsFocused();
  const reduced = useReducedMotion();
  const phase = useSharedValue(0);
  const Lead = recovery ? LockKeyhole : ShoppingBag;
  const Trail = recovery ? ArrowRightLeft : MessageCircle;

  useEffect(() => {
    if (!focused || reduced) return;
    phase.set(withRepeat(withTiming(1, { duration: 3100, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(phase);
  }, [focused, phase, reduced]);

  const lead = useAnimatedStyle(() => ({ transform: [{ translateY: -5 * phase.get() }, { rotate: '-9deg' }] }));
  const trail = useAnimatedStyle(() => ({ transform: [{ translateY: 5 * phase.get() }, { rotate: '10deg' }] }));

  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.scene}>
      <View style={styles.orbit} />
      <Animated.View style={[styles.tile, styles.lead, lead]}>
        <LinearGradient colors={['#FFF3E6', '#E0C9F5']} style={StyleSheet.absoluteFill} />
        <View style={styles.glyph}><Lead size={26} color={colors.action} strokeWidth={1.65} /></View>
      </Animated.View>
      <Animated.View style={[styles.tile, styles.trail, trail]}>
        <LinearGradient colors={['#FEF7FF', '#F0CADD']} style={StyleSheet.absoluteFill} />
        <View style={styles.glyph}><Trail size={17} color={colors.action} strokeWidth={1.7} /></View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { width: 100, height: 86, position: 'relative' },
  glyph: { zIndex: 1 },
  orbit: { position: 'absolute', width: 94, height: 64, left: 2, top: 11, borderRadius: 48, borderWidth: 1, borderColor: 'rgba(255,255,255,.88)', transform: [{ rotate: '-24deg' }] },
  tile: { position: 'absolute', borderWidth: 1, borderColor: '#FFF', overflow: 'hidden', alignItems: 'center', justifyContent: 'center', boxShadow: '0px 5px 12px rgba(104,66,148,.2)' },
  lead: { width: 54, height: 54, left: 10, top: 12, borderRadius: 18 },
  trail: { width: 37, height: 37, right: 2, bottom: 4, borderRadius: 13 },
});
