import React, { useEffect } from 'react';
import { Modal, Platform, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, Check, ShoppingBag, Store } from 'lucide-react-native';
import Animated, {
  cancelAnimation,
  FadeIn,
  FadeInUp,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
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
import { GlassCard, PrimaryButton } from '../../../../core/widgets';
import { LottieFeedback } from '../../../../shared/presentation/components/LottieFeedback';
import { NovaLogo } from '../../../../shared/presentation/components/NovaLogo';

const crystalWelcomeLottie = require('../../../../../assets/animations/crystal-welcome-check.json');
const crystalBackdrop = require('../../../../../assets/brand/nuva-champagne-crystal.png');

interface LoginWelcomeOverlayProps {
  visible: boolean;
  register?: boolean;
  userName?: string;
  role?: UserRole;
  notice?: string;
  onContinue: () => void;
}

export function LoginWelcomeOverlay({
  visible,
  register = false,
  userName,
  role = 'client',
  notice,
  onContinue,
}: LoginWelcomeOverlayProps) {
  const { palette } = useNuvaTheme();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!visible) {
      cancelAnimation(progress);
      progress.set(0);
      return;
    }

    if (!reduceMotion) {
      progress.set(0);
      progress.set(
        withTiming(1, {
          duration: notice ? motionTokens.noticeMs : 1350,
          easing: motionTokens.easeOutCubic,
        }),
      );
    } else {
      progress.set(1);
    }

    return () => cancelAnimation(progress);
  }, [notice, progress, reduceMotion, visible]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${Math.round(progress.get() * 100)}%`,
  }));

  const isSeller = role === 'seller';
  const RoleIcon = isSeller ? Store : ShoppingBag;
  const firstName = userName?.trim().split(/\s+/)[0] || '';
  const accentColor = isSeller ? palette.roleSeller : palette.roleClient;

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop} accessibilityLiveRegion="polite">
        <Image
          source={crystalBackdrop}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          blurRadius={18}
        />

        {Platform.OS !== 'android' ? (
          <BlurView
            intensity={40}
            tint={palette.isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ) : null}

        <LinearGradient
          colors={
            palette.isDark
              ? ['rgba(14,18,27,0.82)', 'rgba(20,26,38,0.92)']
              : ['rgba(255,252,253,0.78)', 'rgba(248,250,254,0.86)', 'rgba(252,246,249,0.90)']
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
            <View
              style={[
                styles.brandChip,
                { backgroundColor: palette.glassFillStrong, borderColor: palette.outerRim },
              ]}
            >
              <NovaLogo size={17} tint={palette.accentText} />
              <Text style={[styles.brandText, { color: palette.ink }]}>NÜVA</Text>
            </View>

            <View style={styles.lottieStage}>
              <LottieFeedback
                source={crystalWelcomeLottie}
                size={136}
                fallback={
                  <View
                    style={[
                      styles.fallbackOrb,
                      {
                        backgroundColor: palette.glassFillStrong,
                        borderColor: palette.outerRim,
                      },
                    ]}
                  >
                    <Check
                      size={34}
                      strokeWidth={1.8}
                      color={isSeller ? palette.roleSellerText : palette.roleClientText}
                    />
                  </View>
                }
              />
            </View>

            <View
              style={[
                styles.rolePill,
                {
                  backgroundColor: palette.glassFillStrong,
                  borderColor: palette.outerRim,
                },
              ]}
            >
              <RoleIcon
                size={13}
                strokeWidth={glassTokens.iconStroke}
                color={isSeller ? palette.roleSellerText : palette.roleClientText}
              />
              <Text
                style={[
                  styles.rolePillText,
                  { color: isSeller ? palette.roleSellerText : palette.roleClientText },
                ]}
              >
                Panel {isSeller ? 'Vendedor' : 'Cliente'}
              </Text>
            </View>

            <Animated.Text
              entering={FadeInUp.delay(80)
                .duration(motionTokens.normalMs)
                .reduceMotion(ReduceMotion.System)}
              style={[styles.title, { color: palette.ink }]}
            >
              {register
                ? firstName
                  ? `Bienvenido, ${firstName}.`
                  : 'Cuenta creada.'
                : firstName
                  ? `Hola de nuevo, ${firstName}.`
                  : 'Bienvenido a NÜVA.'}
            </Animated.Text>

            <Animated.Text
              entering={FadeIn.delay(150)
                .duration(motionTokens.normalMs)
                .reduceMotion(ReduceMotion.System)}
              style={[styles.subtitle, { color: palette.secondary }]}
            >
              {notice ||
                (isSeller
                  ? 'Preparando tu vitrina y consultas en tiempo real…'
                  : 'Preparando tus piezas favoritas y chats en vivo…')}
            </Animated.Text>

            <View style={[styles.progressTrack, { backgroundColor: palette.divider }]}>
              <Animated.View
                style={[
                  styles.progressFill,
                  { backgroundColor: accentColor },
                  progressStyle,
                ]}
              />
            </View>

            <PrimaryButton
              variant="crystal"
              label="Entrar ahora"
              trailing={
                <ArrowRight
                  size={17}
                  strokeWidth={glassTokens.iconStroke}
                  color={palette.ink}
                />
              }
              onPress={onContinue}
              style={styles.cta}
            />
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
    maxWidth: 360,
  },
  card: {
    paddingHorizontal: spacingTokens.md,
    paddingVertical: spacingTokens.lg,
    alignItems: 'center',
    gap: 10,
  },
  brandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
  },
  brandText: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 13,
    letterSpacing: 3,
  },
  lottieStage: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackOrb: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
  },
  rolePillText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 12,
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
    maxWidth: 270,
  },
  progressTrack: {
    width: '100%',
    height: 3.5,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  cta: {
    width: '100%',
    marginTop: 6,
  },
});
