import React, { useEffect } from 'react';
import { Modal, Platform, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, LinearGradient as SvgLinear, Stop } from 'react-native-svg';
import Animated, {
  cancelAnimation,
  FadeIn,
  FadeInUp,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import type { UserRole } from '../../domain/entities/User';
import {
  glassTokens,
  motionTokens,
  spacingTokens,
  typographyTokens,
  useNuvaTheme,
} from '../../../../core/theme';
import { GlassCard } from '../../../../core/widgets';
import { NovaLogo } from '../../../../shared/presentation/components/NovaLogo';

interface LogoutFarewellOverlayProps {
  visible: boolean;
  userName?: string;
  role?: UserRole;
}

export function LogoutFarewellOverlay({
  visible,
  userName,
  role = 'client',
}: LogoutFarewellOverlayProps) {
  const { palette } = useNuvaTheme();
  const reduceMotion = useReducedMotion();
  const ring = useSharedValue(0);
  const float = useSharedValue(0);

  useEffect(() => {
    if (!visible || reduceMotion) {
      cancelAnimation(ring);
      cancelAnimation(float);
      return;
    }
    ring.set(
      withRepeat(
        withTiming(1, { duration: 1900, easing: motionTokens.easeInOutSine }),
        -1,
        true,
      ),
    );
    float.set(
      withRepeat(
        withTiming(1, { duration: 2400, easing: motionTokens.easeInOutSine }),
        -1,
        true,
      ),
    );
    return () => {
      cancelAnimation(ring);
      cancelAnimation(float);
    };
  }, [float, reduceMotion, ring, visible]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.92 + ring.get() * 0.16 }],
    opacity: 0.32 + ring.get() * 0.34,
  }));

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -5 * float.get() }],
  }));

  const firstName = userName?.trim().split(/\s+/)[0] || '';
  const isSeller = role === 'seller';
  const accentColor = isSeller ? palette.roleSeller : palette.roleClient;

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop} accessibilityLiveRegion="polite">
        {Platform.OS !== 'android' ? (
          <BlurView
            intensity={36}
            tint={palette.isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ) : null}

        <LinearGradient
          colors={
            palette.isDark
              ? ['rgba(14,18,27,0.88)', 'rgba(21,28,43,0.94)']
              : ['rgba(250,247,246,0.90)', 'rgba(246,238,235,0.93)', 'rgba(240,245,250,0.95)']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <Animated.View
          entering={ZoomIn.duration(motionTokens.normalMs).reduceMotion(ReduceMotion.System)}
          style={styles.cardWrap}
        >
          <GlassCard
            blur
            tint={isSeller ? 'seller' : 'client'}
            variant="container"
            contentStyle={styles.card}
          >
            <View style={[styles.brandRow, { backgroundColor: palette.glassFillStrong }]}>
              <NovaLogo size={18} tint={palette.secondary} />
              <Text style={[styles.brandText, { color: palette.ink }]}>NÜVA</Text>
            </View>

            <View style={styles.animStage}>
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.pulseRing,
                  {
                    borderColor: isSeller ? palette.roleSellerBorder : palette.roleClientBorder,
                    backgroundColor: isSeller ? palette.roleSellerSoft : palette.roleClientSoft,
                  },
                  ringStyle,
                ]}
              />

              <Svg width={116} height={116} viewBox="0 0 116 116" style={styles.svgFrame}>
                <Defs>
                  <SvgLinear id="farewellCrystalRing" x1="0%" y1="0%" x2="100%" y2="100%">
                    <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                    <Stop offset="55%" stopColor={accentColor} stopOpacity="0.65" />
                    <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.22" />
                  </SvgLinear>
                </Defs>
                <Circle
                  cx="58"
                  cy="58"
                  r="53"
                  fill="none"
                  stroke="url(#farewellCrystalRing)"
                  strokeWidth="2"
                />
              </Svg>

              <Animated.View
                style={[
                  styles.logoOrb,
                  palette.shadowCard,
                  {
                    backgroundColor: palette.glassFillStrong,
                    borderColor: palette.outerRim,
                  },
                  floatStyle,
                ]}
              >
                <NovaLogo
                  size={36}
                  tint={isSeller ? palette.roleSellerText : palette.roleClientText}
                />
              </Animated.View>
            </View>

            <Animated.Text
              entering={FadeInUp.delay(90)
                .duration(motionTokens.normalMs)
                .reduceMotion(ReduceMotion.System)}
              style={[styles.title, { color: palette.ink }]}
            >
              {firstName ? `Hasta pronto, ${firstName}.` : 'Hasta pronto.'}
            </Animated.Text>

            <Animated.Text
              entering={FadeIn.delay(180)
                .duration(motionTokens.normalMs)
                .reduceMotion(ReduceMotion.System)}
              style={[styles.subtitle, { color: palette.secondary }]}
            >
              Cerrando tu sesión de forma segura. Te esperamos de vuelta en NÜVA.
            </Animated.Text>
          </GlassCard>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacingTokens.md,
  },
  cardWrap: {
    width: '100%',
    maxWidth: 350,
  },
  card: {
    paddingHorizontal: spacingTokens.md,
    paddingVertical: spacingTokens.lg,
    alignItems: 'center',
    gap: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: glassTokens.radii.pill,
  },
  brandText: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 13,
    letterSpacing: 3,
  },
  animStage: {
    width: 128,
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  pulseRing: {
    position: 'absolute',
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 1,
  },
  svgFrame: {
    position: 'absolute',
  },
  logoOrb: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 28,
    lineHeight: 34,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: typographyTokens.scale.chat,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 265,
  },
});
