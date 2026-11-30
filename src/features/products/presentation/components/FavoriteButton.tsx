import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Heart } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSessionStore } from '../../../auth/presentation/store/sessionStore';
import { glassTokens, motionTokens, useNuvaTheme } from '../../../../core/theme';
import { useFavorites } from './favoritesStore';

const PARTICLE_ANGLES = [0, 60, 120, 180, 240, 300] as const;

function HeartParticle({
  angleDeg,
  burst,
  color,
}: {
  angleDeg: number;
  burst: { get: () => number };
  color: string;
}) {
  const rad = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(rad) * 18;
  const dy = Math.sin(rad) * 18;

  const style = useAnimatedStyle(() => {
    const p = burst.get();
    return {
      opacity: p > 0.02 ? 1 - p : 0,
      transform: [
        { translateX: dx * p },
        { translateY: dy * p },
        { scale: 0.4 + (1 - p) * 0.8 },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.particle, { backgroundColor: color }, style]}
    />
  );
}

export function FavoriteButton({
  productId,
  size = 48,
}: {
  productId: string;
  size?: number;
}) {
  const { palette } = useNuvaTheme();
  const user = useSessionStore((state) => state.user);
  const saved = useFavorites((state) => !!user && !!state.byAccount[user.id]?.includes(productId));
  const toggle = useFavorites((state) => state.toggle);

  const beat = useSharedValue(1);
  const burst = useSharedValue(0);

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: beat.get() }],
  }));

  if (!user || user.role !== 'client') return null;

  return (
    <Pressable
      accessibilityRole="togglebutton"
      accessibilityState={{ checked: saved }}
      accessibilityLabel={saved ? 'Quitar de favoritos' : 'Guardar en favoritos'}
      hitSlop={6}
      onPress={() => {
        const nextSaved = !saved;
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
        toggle(user.id, productId);
        if (nextSaved) {
          beat.set(
            withSequence(
              withTiming(1.28, {
                duration: 140,
                easing: motionTokens.easeOutCubic,
                reduceMotion: ReduceMotion.System,
              }),
              withSpring(1, { ...motionTokens.springSnappy, reduceMotion: ReduceMotion.System }),
            ),
          );
          burst.set(0);
          burst.set(
            withTiming(1, {
              duration: 420,
              easing: motionTokens.easeOutCubic,
              reduceMotion: ReduceMotion.System,
            }),
          );
        } else {
          beat.set(
            withSequence(
              withTiming(0.88, { duration: 110, reduceMotion: ReduceMotion.System }),
              withSpring(1, { ...motionTokens.springSnappy, reduceMotion: ReduceMotion.System }),
            ),
          );
        }
      }}
      style={styles.hitArea}
    >
      <View
        style={[
          styles.button,
          palette.shadowCard,
          {
            width: size,
            height: size,
            borderRadius: Math.round(size * 0.36),
            backgroundColor: palette.glassFillStrong,
            borderColor: saved ? palette.focusBorder : palette.borderGradient[0],
          },
        ]}
      >
        {PARTICLE_ANGLES.map((angle) => (
          <HeartParticle
            key={angle}
            angleDeg={angle}
            burst={burst}
            color={palette.accent}
          />
        ))}
        <Animated.View style={heartStyle}>
          <Heart
            size={19}
            strokeWidth={glassTokens.iconStroke}
            color={saved ? palette.accentText : palette.ink}
            fill={saved ? palette.accent : 'none'}
          />
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hitArea: {
    minWidth: glassTokens.touchMin,
    minHeight: glassTokens.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  particle: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
  },
});
