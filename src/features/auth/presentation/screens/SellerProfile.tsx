import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  ArrowRight,
  LogOut,
  MessageCircle,
  Moon,
  Package,
  Plus,
  ShieldCheck,
  Store,
  Sun,
} from 'lucide-react-native';
import Animated, { FadeInDown, ReduceMotion, useReducedMotion } from 'react-native-reanimated';
import { container } from '../../../../di/container';
import { redirectAfterLogout } from '../../../../core/router';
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
  InitialsAvatar,
  PrimaryButton,
} from '../../../../core/widgets';
import { LogoutFarewellOverlay } from '../components/LogoutFarewellOverlay';
import { useSessionStore } from '../store/sessionStore';

export default function SellerProfile() {
  const { palette, mode, toggleMode } = useNuvaTheme();
  const user = useSessionStore((state) => state.user);
  const clear = useSessionStore((state) => state.clear);
  const reduceMotion = useReducedMotion();
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState('');

  const logout = async () => {
    if (closing) return;
    setClosing(true);
    setError('');
    try {
      const waitMs = reduceMotion ? 220 : 1350;
      await Promise.all([
        container.auth.logout.execute(),
        new Promise<void>((resolve) => setTimeout(resolve, waitMs)),
      ]);
      clear();
      redirectAfterLogout();
    } catch {
      setError('No fue posible cerrar la sesión. Inténtalo otra vez.');
      setClosing(false);
    }
  };

  return (
    <AppBackground boutique>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <Animated.View
            entering={FadeInDown.duration(motionTokens.normalMs).reduceMotion(ReduceMotion.System)}
          >
            <Text accessibilityRole="header" style={[styles.title, { color: palette.ink }]}>
              Perfil.
            </Text>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(motionTokens.staggerMs)
              .duration(motionTokens.normalMs)
              .reduceMotion(ReduceMotion.System)}
          >
            <GlassCard blur tint="seller" variant="container" contentStyle={styles.profileCard}>
              <InitialsAvatar
                name={user?.name ?? 'Vendedor'}
                role="seller"
                size={84}
                showRoleBadge
              />

              <Text style={[styles.name, { color: palette.ink }]}>
                {user?.name ?? 'Vendedor NÜVA'}
              </Text>

              <View
                style={[
                  styles.roleChip,
                  {
                    backgroundColor: palette.glassFillStrong,
                    borderColor: palette.outerRim,
                  },
                ]}
              >
                <Store
                  size={13}
                  strokeWidth={glassTokens.iconStroke}
                  color={palette.roleSellerText}
                />
                <Text style={[styles.roleText, { color: palette.roleSellerText }]}>
                  Cuenta Vendedor
                </Text>
              </View>

              <View style={styles.verifiedRow}>
                <ShieldCheck
                  size={15}
                  strokeWidth={glassTokens.iconStroke}
                  color={palette.online}
                />
                <Text style={[styles.verifiedText, { color: palette.secondary }]}>
                  Vitrina activa para publicar y responder
                </Text>
              </View>
            </GlassCard>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(motionTokens.staggerMs * 2)
              .duration(motionTokens.normalMs)
              .reduceMotion(ReduceMotion.System)}
            style={styles.actions}
          >
            <GlassCard
              blur={false}
              onPress={() => router.push('/seller/products')}
              accessibilityLabel="Mis productos"
              contentStyle={styles.actionRow}
            >
              <View style={[styles.actionIcon, { backgroundColor: palette.roleSellerSoft }]}>
                <Package size={19} strokeWidth={glassTokens.iconStroke} color={palette.roleSellerText} />
              </View>
              <View style={styles.actionCopy}>
                <Text style={[styles.actionTitle, { color: palette.ink }]}>Mis productos</Text>
                <Text style={[styles.actionSub, { color: palette.secondary }]}>
                  Administra y edita tus publicaciones
                </Text>
              </View>
              <ArrowRight size={17} strokeWidth={glassTokens.iconStroke} color={palette.secondary} />
            </GlassCard>

            <GlassCard
              blur={false}
              onPress={() => router.push('/seller/conversations')}
              accessibilityLabel="Mensajes de clientes"
              contentStyle={styles.actionRow}
            >
              <View style={[styles.actionIcon, { backgroundColor: palette.roleSellerSoft }]}>
                <MessageCircle
                  size={19}
                  strokeWidth={glassTokens.iconStroke}
                  color={palette.roleSellerText}
                />
              </View>
              <View style={styles.actionCopy}>
                <Text style={[styles.actionTitle, { color: palette.ink }]}>Mensajes</Text>
                <Text style={[styles.actionSub, { color: palette.secondary }]}>
                  Atiende consultas de clientes en vivo
                </Text>
              </View>
              <ArrowRight size={17} strokeWidth={glassTokens.iconStroke} color={palette.secondary} />
            </GlassCard>

            <GlassCard
              blur={false}
              onPress={() => router.push('/seller/create')}
              accessibilityLabel="Publicar nuevo producto"
              contentStyle={styles.actionRow}
            >
              <View style={[styles.actionIcon, { backgroundColor: palette.roleSellerSoft }]}>
                <Plus size={19} strokeWidth={glassTokens.iconStroke} color={palette.roleSellerText} />
              </View>
              <View style={styles.actionCopy}>
                <Text style={[styles.actionTitle, { color: palette.ink }]}>Publicar producto</Text>
                <Text style={[styles.actionSub, { color: palette.secondary }]}>
                  Añade una nueva pieza al catálogo
                </Text>
              </View>
              <ArrowRight size={17} strokeWidth={glassTokens.iconStroke} color={palette.secondary} />
            </GlassCard>

            <GlassCard
              blur={false}
              onPress={toggleMode}
              accessibilityLabel="Cambiar apariencia claro u oscuro"
              contentStyle={styles.actionRow}
            >
              <View style={[styles.actionIcon, { backgroundColor: palette.accentSoft }]}>
                {mode === 'dark' ? (
                  <Sun size={19} strokeWidth={glassTokens.iconStroke} color={palette.accentText} />
                ) : (
                  <Moon size={19} strokeWidth={glassTokens.iconStroke} color={palette.accentText} />
                )}
              </View>
              <View style={styles.actionCopy}>
                <Text style={[styles.actionTitle, { color: palette.ink }]}>
                  Apariencia {mode === 'dark' ? 'oscura' : 'clara'}
                </Text>
                <Text style={[styles.actionSub, { color: palette.secondary }]}>
                  Cambiar entre cristal claro y modo oscuro
                </Text>
              </View>
              <ArrowRight size={17} strokeWidth={glassTokens.iconStroke} color={palette.secondary} />
            </GlassCard>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(motionTokens.staggerMs * 3)
              .duration(motionTokens.normalMs)
              .reduceMotion(ReduceMotion.System)}
          >
            <PrimaryButton
              variant="danger"
              label={closing ? 'Cerrando sesión…' : 'Cerrar sesión'}
              loading={closing}
              leading={
                !closing ? (
                  <LogOut
                    size={18}
                    strokeWidth={glassTokens.iconStroke}
                    color={palette.errorText}
                  />
                ) : undefined
              }
              onPress={() => {
                void logout();
              }}
            />
          </Animated.View>

          {error ? (
            <Text accessibilityLiveRegion="polite" style={[styles.error, { color: palette.errorText }]}>
              {error}
            </Text>
          ) : null}
        </ScrollView>

        <LogoutFarewellOverlay visible={closing} userName={user?.name} role="seller" />
      </SafeAreaView>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
  },
  scroll: {
    paddingHorizontal: spacingTokens.screenMargin,
    paddingTop: spacingTokens.xs,
    paddingBottom: 118,
    gap: spacingTokens.sm,
  },
  title: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.6,
  },
  profileCard: {
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 26,
    lineHeight: 30,
    marginTop: 6,
  },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
  },
  roleText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 12,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  verifiedText: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 13,
  },
  actions: {
    gap: 10,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCopy: {
    flex: 1,
    gap: 2,
  },
  actionTitle: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 15,
  },
  actionSub: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 12.5,
  },
  error: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 13,
    textAlign: 'center',
  },
});
