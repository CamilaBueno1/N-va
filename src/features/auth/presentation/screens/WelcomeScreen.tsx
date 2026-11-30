import React, { useEffect } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useIsFocused } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, ShoppingBag, Store } from 'lucide-react-native';
import Animated, {
  cancelAnimation,
  FadeInDown,
  FadeInUp,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { UserRole } from '../../domain/entities/User';
import { toRoleQueryParam } from '../../../../core/router';
import {
  glassTokens,
  motionTokens,
  spacingTokens,
  typographyTokens,
  useNuvaTheme,
} from '../../../../core/theme';
import { AppBackground, GlassCard, LiveBadge, PrimaryButton } from '../../../../core/widgets';
import { NovaLogo } from '../../../../shared/presentation/components/NovaLogo';
import { markWelcomeSeen } from '../store/welcomePreference';

const boutiqueCrystalImg = require('../../../../../assets/brand/nuva-champagne-crystal.png');

const enterStep = (step: number) =>
  (step === 0 ? FadeInDown : FadeInUp)
    .duration(motionTokens.normalMs)
    .delay(step * motionTokens.staggerMs)
    .easing(motionTokens.easeOutCubic)
    .reduceMotion(ReduceMotion.System);

export default function WelcomeScreen() {
  const { palette } = useNuvaTheme();
  const { height, width, fontScale } = useWindowDimensions();
  const compact = height < 760;
  const editorialAccent = palette.accentText;
  const editorialInk = palette.ink;
  const stackCards = width < 310 || fontScale > 1.3;
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();

  const artFloat = useSharedValue(0);
  const ambientGlow = useSharedValue(0);
  const prismBeamA = useSharedValue(-200);
  const prismBeamB = useSharedValue(520);
  const ctaGlintX = useSharedValue(-160);
  const msgDot1 = useSharedValue(0);
  const msgDot2 = useSharedValue(0);
  const msgDot3 = useSharedValue(0);

  useEffect(() => {
    if (!focused || reduceMotion) {
      cancelAnimation(artFloat);
      cancelAnimation(ambientGlow);
      cancelAnimation(prismBeamA);
      cancelAnimation(prismBeamB);
      cancelAnimation(ctaGlintX);
      cancelAnimation(msgDot1);
      cancelAnimation(msgDot2);
      cancelAnimation(msgDot3);
      return;
    }

    artFloat.set(
      withRepeat(
        withTiming(1, { duration: 2900, easing: motionTokens.easeInOutSine }),
        -1,
        true,
      ),
    );

    ambientGlow.set(
      withRepeat(
        withTiming(1, { duration: 3800, easing: motionTokens.easeInOutSine }),
        -1,
        true,
      ),
    );

    prismBeamA.set(-200);
    prismBeamA.set(
      withRepeat(
        withSequence(
          withDelay(1400, withTiming(520, { duration: 1550, easing: motionTokens.easeOutCubic })),
          withTiming(-200, { duration: 0 }),
        ),
        -1,
        false,
      ),
    );

    prismBeamB.set(520);
    prismBeamB.set(
      withRepeat(
        withSequence(
          withDelay(3100, withTiming(-200, { duration: 1750, easing: motionTokens.easeOutCubic })),
          withTiming(520, { duration: 0 }),
        ),
        -1,
        false,
      ),
    );

    ctaGlintX.set(-160);
    ctaGlintX.set(
      withRepeat(
        withSequence(
          withDelay(2400, withTiming(480, { duration: 1150, easing: motionTokens.easeOutCubic })),
          withTiming(-160, { duration: 0 }),
        ),
        -1,
        false,
      ),
    );

    const wave = (delayMs: number) =>
      withDelay(
        delayMs,
        withRepeat(
          withSequence(
            withTiming(-4, { duration: 300, easing: motionTokens.easeOutCubic }),
            withTiming(0, { duration: 300, easing: motionTokens.easeInOutSine }),
            withDelay(420, withTiming(0, { duration: 1 })),
          ),
          -1,
          false,
        ),
      );

    msgDot1.set(wave(0));
    msgDot2.set(wave(130));
    msgDot3.set(wave(260));

    return () => {
      cancelAnimation(artFloat);
      cancelAnimation(ambientGlow);
      cancelAnimation(prismBeamA);
      cancelAnimation(prismBeamB);
      cancelAnimation(ctaGlintX);
      cancelAnimation(msgDot1);
      cancelAnimation(msgDot2);
      cancelAnimation(msgDot3);
    };
  }, [
    ambientGlow,
    artFloat,
    ctaGlintX,
    focused,
    msgDot1,
    msgDot2,
    msgDot3,
    prismBeamA,
    prismBeamB,
    reduceMotion,
  ]);

  const artMotion = useAnimatedStyle(() => ({
    transform: [
      { translateY: 6 - 18 * artFloat.get() },
      { scale: 1.03 + 0.038 * artFloat.get() },
      { rotate: `${-1.2 + 2.4 * artFloat.get()}deg` },
    ],
  }));

  const auraStyle = useAnimatedStyle(() => ({
    opacity: 0.28 + 0.34 * ambientGlow.get(),
    transform: [{ scale: 0.96 + 0.08 * ambientGlow.get() }],
  }));

  const beamAStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: prismBeamA.get() }, { skewX: '-24deg' }],
  }));

  const beamBStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: prismBeamB.get() }, { skewX: '20deg' }],
  }));

  const ctaGlintStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: ctaGlintX.get() }, { skewX: '-24deg' }],
  }));

  const msgFloatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -4 * ambientGlow.get() }],
  }));

  const iconFloatClient = useAnimatedStyle(() => ({
    transform: [{ translateY: -3.5 * artFloat.get() }],
  }));

  const iconFloatSeller = useAnimatedStyle(() => ({
    transform: [{ translateY: 3.5 * (artFloat.get() - 0.5) }],
  }));

  const dot1Style = useAnimatedStyle(() => ({ transform: [{ translateY: msgDot1.get() }] }));
  const dot2Style = useAnimatedStyle(() => ({ transform: [{ translateY: msgDot2.get() }] }));
  const dot3Style = useAnimatedStyle(() => ({ transform: [{ translateY: msgDot3.get() }] }));

  const proceed = (pathname: '/login' | '/register' | '/role', role?: UserRole) => {
    void markWelcomeSeen().catch(() => undefined);
    if (role) {
      router.push({ pathname, params: { role: toRoleQueryParam(role) } });
    } else {
      router.push(pathname);
    }
  };

  return (
    <AppBackground boutique>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={[
            styles.container,
            compact && styles.containerCompact,
            width >= 380 && { paddingHorizontal: Math.min(34, width * 0.08) },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Píldora superior de cristal [ 🌿 NÜVA ] */}
          <Animated.View
            entering={enterStep(0)}
            style={[styles.brandWrap, compact && styles.brandWrapCompact]}
          >
            <GlassCard radius={glassTokens.radii.pill} contentStyle={styles.brandPill}>
              <NovaLogo size={21} tint={editorialAccent} />
              <Text style={[styles.brandWord, { color: palette.ink }]}>NÜVA</Text>
            </GlassCard>
          </Animated.View>

          {/* Vitral principal limpio con levitación 3D y refracción óptica de cristal */}
          <Animated.View entering={enterStep(1)} style={styles.heroOuter}>
            <GlassCard
              variant="container"
              style={styles.heroSurface}
              contentStyle={[styles.heroCard, compact && styles.heroCardCompact]}
            >
              {/* Resplandor ambiental suave detrás del cristal */}
              <Animated.View pointerEvents="none" style={[styles.ambientAura, auraStyle]}>
                <LinearGradient
                  colors={[
                    'rgba(255, 224, 212, 0.45)',
                    'rgba(220, 238, 255, 0.35)',
                    'rgba(255, 255, 255, 0)',
                  ]}
                  start={{ x: 0.2, y: 0 }}
                  end={{ x: 0.85, y: 0.9 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>

              {/* Cartera y esfera 3D levitando limpiamente sin capas falsas */}
              <Animated.View pointerEvents="none" style={[styles.heroArt, artMotion]}>
                <Image
                  source={boutiqueCrystalImg}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  contentPosition="center"
                />
              </Animated.View>

              {/* Velo inferior suave para legibilidad editorial */}
              <LinearGradient
                pointerEvents="none"
                colors={
                  palette.isDark
                    ? [
                        'rgba(14, 18, 27, 0.06)',
                        'rgba(14, 18, 27, 0.22)',
                        'rgba(14, 18, 27, 0.84)',
                        'rgba(14, 18, 27, 0.96)',
                      ]
                    : [
                        'rgba(255, 255, 255, 0.04)',
                        'rgba(255, 255, 255, 0.04)',
                        'rgba(248, 250, 253, 0.48)',
                        'rgba(244, 247, 251, 0.96)',
                      ]
                }
                locations={[0, 0.38, 0.68, 0.85]}
                style={StyleSheet.absoluteFill}
              />

              {/* Doble haz prismático óptico cruzando el cristal */}
              <Animated.View pointerEvents="none" style={[styles.prismBeam, beamAStyle]}>
                <LinearGradient
                  colors={[
                    'rgba(255,255,255,0)',
                    'rgba(255,244,238,0.44)',
                    'rgba(255,255,255,0.68)',
                    'rgba(255,255,255,0)',
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>

              <Animated.View pointerEvents="none" style={[styles.prismBeamSoft, beamBStyle]}>
                <LinearGradient
                  colors={[
                    'rgba(255,255,255,0)',
                    'rgba(218,238,255,0.42)',
                    'rgba(255,255,255,0.52)',
                    'rgba(255,255,255,0)',
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>

              {/* Fila superior minimalista: estado en vivo y burbuja de mensaje cristalina */}
              <View style={styles.heroTop}>
                <View
                  style={[
                    styles.liveChip,
                    {
                      backgroundColor: palette.glassFillStrong,
                      borderColor: palette.outerRim,
                    },
                  ]}
                >
                  <LiveBadge label="Chat en vivo" />
                </View>

                <Animated.View
                  pointerEvents="none"
                  accessibilityElementsHidden
                  style={[
                    styles.messageAnimBubble,
                    palette.shadowCard,
                    {
                      backgroundColor: palette.glassFillStrong,
                      borderColor: palette.outerRim,
                    },
                    msgFloatStyle,
                  ]}
                >
                  <Animated.View
                    style={[styles.msgDot, { backgroundColor: palette.roleClient }, dot1Style]}
                  />
                  <Animated.View
                    style={[styles.msgDot, { backgroundColor: editorialAccent }, dot2Style]}
                  />
                  <Animated.View
                    style={[styles.msgDot, { backgroundColor: palette.roleSeller }, dot3Style]}
                  />
                </Animated.View>
              </View>

              <View style={styles.heroBottom}>
                <Text
                  accessibilityRole="header"
                  style={[
                    styles.heroTitle,
                    compact && styles.heroTitleCompact,
                    { color: editorialInk },
                  ]}
                >
                  Bienvenido.
                </Text>
                <Text style={[styles.heroSubtitle, { color: palette.secondary }]}>
                  Explora y conversa en tiempo real.
                </Text>
              </View>
            </GlassCard>
          </Animated.View>

          {/* Tarjetas Cliente y Vendedor */}
          <Animated.View
            entering={enterStep(2)}
            style={[styles.rolesRow, stackCards && styles.rolesStacked]}
          >
            <View style={styles.roleCol}>
              <GlassCard
                tint="client"
                onPress={() => proceed('/login', 'client')}
                accessibilityLabel="Ingresar como Cliente"
                contentStyle={[styles.roleCard, compact && styles.roleCardCompact]}
              >
                <View
                  pointerEvents="none"
                  style={[
                    styles.cornerCapsule,
                    {
                      backgroundColor: 'rgba(255, 255, 255, 0.92)',
                      borderColor: palette.roleClientBorder,
                    },
                  ]}
                />

                <Animated.View
                  style={[
                    styles.roleIconFrame,
                    {
                      backgroundColor: palette.glassFillStrong,
                      borderColor: palette.outerRim,
                    },
                    iconFloatClient,
                  ]}
                >
                  <ShoppingBag size={25} strokeWidth={1.5} color={palette.roleClientText} />
                </Animated.View>

                <Text style={[styles.roleKicker, { color: palette.roleClientText }]}>
                  Ingresar como
                </Text>
                <Text style={[styles.roleName, { color: palette.ink }]}>Cliente</Text>
              </GlassCard>
            </View>

            <View style={styles.roleCol}>
              <GlassCard
                tint="seller"
                onPress={() => proceed('/login', 'seller')}
                accessibilityLabel="Ingresar como Vendedor"
                contentStyle={[styles.roleCard, compact && styles.roleCardCompact]}
              >
                <View
                  pointerEvents="none"
                  style={[
                    styles.cornerCapsule,
                    {
                      backgroundColor: 'rgba(255, 255, 255, 0.92)',
                      borderColor: palette.roleSellerBorder,
                    },
                  ]}
                />

                <Animated.View
                  style={[
                    styles.roleIconFrame,
                    {
                      backgroundColor: palette.glassFillStrong,
                      borderColor: palette.outerRim,
                    },
                    iconFloatSeller,
                  ]}
                >
                  <Store size={25} strokeWidth={1.5} color={palette.roleSellerText} />
                </Animated.View>

                <Text style={[styles.roleKicker, { color: palette.roleSellerText }]}>
                  Ingresar como
                </Text>
                <Text style={[styles.roleName, { color: palette.ink }]}>Vendedor</Text>
              </GlassCard>
            </View>
          </Animated.View>

          {/* Píldora inferior champán-cristal con brillo óptico */}
          <Animated.View entering={enterStep(3)} style={styles.bottomSection}>
            <View style={styles.ctaWrap}>
              <PrimaryButton
                variant="boutique"
                label="¿Ya tienes cuenta? Iniciar sesión"
                trailing={
                  <ArrowRight
                    size={18}
                    strokeWidth={glassTokens.iconStroke}
                    color={palette.ink}
                  />
                }
                onPress={() => proceed('/login')}
              />
              <Animated.View pointerEvents="none" style={[styles.ctaGlint, ctaGlintStyle]}>
                <LinearGradient
                  colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.58)', 'rgba(255,255,255,0)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            </View>

            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Primera vez en NÜVA, crear cuenta"
              onPress={() => proceed('/role')}
              style={styles.createAccountBtn}
            >
              <Text style={[styles.createAccountText, { color: palette.secondary }]}>
                ¿Primera vez en NÜVA?{' '}
                <Text style={[styles.createAccountUnderline, { color: palette.ink }]}>
                  Crear cuenta
                </Text>
              </Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: spacingTokens.screenMargin,
    paddingTop: spacingTokens.xs,
    paddingBottom: spacingTokens.sm,
    gap: 15,
  },
  containerCompact: {
    gap: 10,
  },
  brandWrap: {
    alignItems: 'center',
    paddingTop: 14,
    paddingBottom: 10,
  },
  brandWrapCompact: {
    paddingTop: 4,
    paddingBottom: 6,
  },
  brandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 10,
  },
  brandWord: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 16,
    letterSpacing: 3.4,
  },
  heroOuter: {
    flexGrow: 1,
  },
  heroSurface: {
    flex: 1,
  },
  heroCard: {
    flex: 1,
    minHeight: 335,
    padding: 22,
    justifyContent: 'flex-end',
  },
  heroCardCompact: {
    minHeight: 270,
    padding: 16,
  },
  ambientAura: {
    ...StyleSheet.absoluteFill,
  },
  heroArt: {
    ...StyleSheet.absoluteFill,
    bottom: '18%',
  },
  prismBeam: {
    position: 'absolute',
    top: -30,
    bottom: -30,
    width: 118,
  },
  prismBeamSoft: {
    position: 'absolute',
    top: -30,
    bottom: -30,
    width: 92,
  },
  heroTop: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  liveChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
  },
  messageAnimBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 14,
    height: 32,
    borderRadius: 16,
    borderBottomLeftRadius: 5,
    borderWidth: 1.2,
  },
  msgDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  heroBottom: {
    gap: 8,
    paddingTop: 72,
  },
  heroTitle: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 48,
    lineHeight: 52,
    letterSpacing: -0.8,
  },
  heroTitleCompact: {
    fontSize: 38,
    lineHeight: 42,
  },
  heroSubtitle: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 15,
    lineHeight: 21,
    maxWidth: 325,
  },
  rolesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  rolesStacked: {
    flexDirection: 'column',
  },
  roleCol: {
    flex: 1,
  },
  roleCard: {
    minHeight: 146,
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  roleCardCompact: {
    minHeight: 126,
    paddingVertical: 12,
  },
  cornerCapsule: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 22,
    height: 9,
    borderRadius: 5,
    borderWidth: 1,
  },
  roleIconFrame: {
    width: 56,
    height: 56,
    borderRadius: 18,
    borderWidth: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  roleKicker: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 12,
  },
  roleName: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 23,
    lineHeight: 27,
  },
  bottomSection: {
    gap: 6,
  },
  ctaWrap: {
    overflow: 'hidden',
    borderRadius: glassTokens.radii.pill,
  },
  ctaGlint: {
    position: 'absolute',
    top: -10,
    bottom: -10,
    width: 84,
  },
  createAccountBtn: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createAccountText: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 13.5,
  },
  createAccountUnderline: {
    fontFamily: typographyTokens.bodySemiBold,
    textDecorationLine: 'underline',
  },
});
