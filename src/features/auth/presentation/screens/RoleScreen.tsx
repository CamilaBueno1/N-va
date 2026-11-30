import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, ArrowRight, Check, ShoppingBag, Store } from 'lucide-react-native';
import Animated, { FadeInDown, FadeInUp, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import type { UserRole } from '../../domain/entities/User';
import { getRoleDisplayLabel, navigateToRegisterWithRole } from '../../../../core/router';
import {
  glassTokens,
  motionTokens,
  spacingTokens,
  typographyTokens,
  useNuvaTheme,
} from '../../../../core/theme';
import {
  AppBackground,
  GlassCard,
  GlassIconButton,
  PrimaryButton,
} from '../../../../core/widgets';
import { NovaLogo } from '../../../../shared/presentation/components/NovaLogo';

export default function RoleScreen() {
  const { palette } = useNuvaTheme();
  const [role, setRole] = useState<UserRole>('client');
  const roleWord = getRoleDisplayLabel(role);

  return (
    <AppBackground boutique>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Animated.View
            entering={FadeInDown.duration(motionTokens.fastMs).reduceMotion(ReduceMotion.System)}
            style={styles.topRow}
          >
            <GlassIconButton
              blur
              accessibilityLabel="Volver"
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))}
              icon={<ArrowLeft size={20} strokeWidth={glassTokens.iconStroke} color={palette.ink} />}
            />
            <GlassCard blur radius={glassTokens.radii.pill} contentStyle={styles.brandPill}>
              <NovaLogo size={18} tint={palette.secondary} />
              <Text style={[styles.brandWord, { color: palette.ink }]}>NÜVA</Text>
            </GlassCard>
          </Animated.View>

          <View style={styles.center}>
            <Animated.View
              entering={FadeInUp.duration(motionTokens.normalMs).reduceMotion(ReduceMotion.System)}
              style={styles.heroCopy}
            >
              <Text accessibilityRole="header" style={[styles.title, { color: palette.ink }]}>
                Elige tu rol.
              </Text>
              <Text style={[styles.subtitle, { color: palette.secondary }]}>
                Selecciona cómo quieres empezar hoy en NÜVA.
              </Text>
            </Animated.View>

            <View accessibilityRole="radiogroup" style={styles.cardsStack}>
              <GlassCard
                tint="client"
                onPress={() => setRole('client')}
                accessibilityRole="radio"
                accessibilityLabel="Cliente"
                accessibilityState={{ checked: role === 'client' }}
                contentStyle={styles.roleOption}
              >
                <View
                  style={[
                    styles.roleIconTile,
                    {
                      backgroundColor: palette.glassFillStrong,
                      borderColor: palette.outerRim,
                    },
                  ]}
                >
                  <ShoppingBag
                    size={24}
                    strokeWidth={glassTokens.iconStroke}
                    color={palette.roleClientText}
                  />
                </View>

                <View style={styles.roleOptionCopy}>
                  <Text style={[styles.roleOptionTitle, { color: palette.ink }]}>Cliente</Text>
                  <Text style={[styles.roleOptionDesc, { color: palette.secondary }]}>
                    Explora el catálogo y conversa directo con cada vendedor.
                  </Text>
                </View>

                <View
                  style={[
                    styles.radioCircle,
                    role === 'client'
                      ? { backgroundColor: palette.roleClient, borderColor: palette.roleClient }
                      : { borderColor: palette.roleClientBorder, backgroundColor: palette.glassFillStrong },
                  ]}
                >
                  {role === 'client' ? (
                    <Animated.View entering={ZoomIn.duration(200).reduceMotion(ReduceMotion.System)}>
                      <Check size={14} strokeWidth={2.6} color="#FFFFFF" />
                    </Animated.View>
                  ) : null}
                </View>
              </GlassCard>

              <GlassCard
                tint="seller"
                onPress={() => setRole('seller')}
                accessibilityRole="radio"
                accessibilityLabel="Vendedor"
                accessibilityState={{ checked: role === 'seller' }}
                contentStyle={styles.roleOption}
              >
                <View
                  style={[
                    styles.roleIconTile,
                    {
                      backgroundColor: palette.glassFillStrong,
                      borderColor: palette.outerRim,
                    },
                  ]}
                >
                  <Store
                    size={24}
                    strokeWidth={glassTokens.iconStroke}
                    color={palette.roleSellerText}
                  />
                </View>

                <View style={styles.roleOptionCopy}>
                  <Text style={[styles.roleOptionTitle, { color: palette.ink }]}>Vendedor</Text>
                  <Text style={[styles.roleOptionDesc, { color: palette.secondary }]}>
                    Publica tus piezas y responde al instante a tus clientes.
                  </Text>
                </View>

                <View
                  style={[
                    styles.radioCircle,
                    role === 'seller'
                      ? { backgroundColor: palette.roleSeller, borderColor: palette.roleSeller }
                      : { borderColor: palette.roleSellerBorder, backgroundColor: palette.glassFillStrong },
                  ]}
                >
                  {role === 'seller' ? (
                    <Animated.View entering={ZoomIn.duration(200).reduceMotion(ReduceMotion.System)}>
                      <Check size={14} strokeWidth={2.6} color="#FFFFFF" />
                    </Animated.View>
                  ) : null}
                </View>
              </GlassCard>
            </View>

            <PrimaryButton
              variant={role === 'seller' ? 'seller' : 'client'}
              label={`Continuar como ${roleWord}`}
              trailing={
                <ArrowRight
                  size={18}
                  strokeWidth={glassTokens.iconStroke}
                  color={palette.inkOnAccent}
                />
              }
              onPress={() => navigateToRegisterWithRole(role)}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    paddingHorizontal: spacingTokens.screenMargin,
    paddingVertical: spacingTokens.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  brandWord: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 14,
    letterSpacing: 3,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    gap: spacingTokens.md,
    paddingVertical: spacingTokens.md,
  },
  heroCopy: {
    gap: 6,
  },
  title: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 38,
    lineHeight: 42,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: typographyTokens.scale.chat,
    lineHeight: typographyTokens.lineHeight.chat,
  },
  cardsStack: {
    gap: 12,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
  },
  roleIconTile: {
    width: 54,
    height: 54,
    borderRadius: 18,
    borderWidth: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleOptionCopy: {
    flex: 1,
    gap: 4,
  },
  roleOptionTitle: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 23,
    lineHeight: 27,
  },
  roleOptionDesc: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 13,
    lineHeight: 18,
  },
  radioCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
