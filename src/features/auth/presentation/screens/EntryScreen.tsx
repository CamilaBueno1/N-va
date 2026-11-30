import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { resolveSessionRedirect } from '../../../../core/router';
import { motionTokens, typographyTokens, useNuvaTheme } from '../../../../core/theme';
import { NovaLogo } from '../../../../shared/presentation/components/NovaLogo';
import { useSessionStore } from '../store/sessionStore';

export default function EntryScreen() {
  const { palette } = useNuvaTheme();
  const { user, hydrationComplete } = useSessionStore();
  const reduceMotion = useReducedMotion();
  const [splashDone, setSplashDone] = useState(false);

  const opacity = useSharedValue(reduceMotion ? 1 : 0);
  const scale = useSharedValue(reduceMotion ? 1 : 0.9);
  const flashX = useSharedValue(-150);

  useEffect(() => {
    const duration = reduceMotion ? 220 : motionTokens.splashMs;
    const timer = setTimeout(() => {
      setSplashDone(true);
    }, duration);

    if (!reduceMotion) {
      opacity.set(
        withTiming(1, { duration: motionTokens.slowMs, easing: motionTokens.easeOutCubic }),
      );
      scale.set(
        withTiming(1, { duration: motionTokens.slowMs, easing: motionTokens.easeOutCubic }),
      );
      flashX.set(
        withDelay(
          260,
          withTiming(180, {
            duration: 680,
            easing: motionTokens.easeOutCubic,
          }),
        ),
      );
    }

    return () => {
      clearTimeout(timer);
      cancelAnimation(opacity);
      cancelAnimation(scale);
      cancelAnimation(flashX);
    };
  }, [flashX, opacity, reduceMotion, scale]);

  const brandAnim = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ scale: scale.get() }],
  }));

  const flashAnim = useAnimatedStyle(() => ({
    transform: [{ translateX: flashX.get() }, { skewX: '-22deg' }],
  }));

  if (splashDone && hydrationComplete) {
    return <Redirect href={resolveSessionRedirect(user)} />;
  }

  return (
    <View
      accessibilityLabel="Iniciando NÜVA"
      style={[styles.screen, { backgroundColor: palette.background[0] }]}
    >
      <StatusBar style={palette.isDark ? 'light' : 'dark'} />
      <Animated.View style={[styles.logoLockup, brandAnim]}>
        <NovaLogo size={48} tint={palette.accentText} />
        <Text style={[styles.wordmark, { color: palette.ink }]}>NÜVA</Text>

        {!reduceMotion ? (
          <Animated.View pointerEvents="none" style={[styles.flashBeam, flashAnim]}>
            <LinearGradient
              colors={[
                'rgba(255, 255, 255, 0)',
                'rgba(139, 123, 255, 0.28)',
                'rgba(255, 255, 255, 0.92)',
                'rgba(255, 255, 255, 0)',
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLockup: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 32,
    paddingVertical: 20,
    overflow: 'hidden',
  },
  wordmark: {
    fontFamily: typographyTokens.displayFont,
    fontSize: typographyTokens.scale.hero,
    letterSpacing: 6,
  },
  flashBeam: {
    position: 'absolute',
    top: -16,
    bottom: -16,
    width: 72,
  },
});
