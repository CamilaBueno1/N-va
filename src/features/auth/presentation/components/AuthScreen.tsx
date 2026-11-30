import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Info,
  Lock,
  Mail,
  ShoppingBag,
  Store,
  User,
  X,
} from 'lucide-react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeOutDown,
  ReduceMotion,
} from 'react-native-reanimated';
import type { UserRole } from '../../domain/entities/User';
import { getRoleDisplayLabel, toRoleQueryParam } from '../../../../core/router';
import {
  glassTokens,
  motionTokens,
  spacingTokens,
  typographyTokens,
  useNuvaTheme,
} from '../../../../core/theme';
import {
  AppBackground,
  AppTextField,
  GlassCard,
  GlassIconButton,
  PrimaryButton,
  RoleSelector,
} from '../../../../core/widgets';
import { NovaLogo } from '../../../../shared/presentation/components/NovaLogo';
import { useAuth } from '../hooks/useAuth';
import { useSessionStore } from '../store/sessionStore';
import { LoginWelcomeOverlay } from './LoginWelcomeOverlay';

const boutiqueArt = require('../../../../../assets/brand/nuva-champagne-crystal.png');

export function AuthScreen({ register = false }: { register?: boolean }) {
  const { palette } = useNuvaTheme();
  const sessionUser = useSessionStore((state) => state.user);
  const { width, height, fontScale } = useWindowDimensions();
  const wide = width >= 940 && fontScale <= 1.25;
  const compact = height < 740;
  const { role: selectedRoleParam } = useLocalSearchParams<{ role?: string }>();
  const {
    role,
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    status,
    error,
    clearFeedback,
    roleMismatchNotice,
    actualRole,
    submit,
    goHome,
  } = useAuth(register, selectedRoleParam);

  const roleWord = getRoleDisplayLabel(role);
  const busy = status === 'loading' || status === 'success';
  const isSeller = role === 'seller';
  const RoleIcon = isSeller ? Store : ShoppingBag;

  const handleRoleChange = (nextRole: UserRole) => {
    clearFeedback();
    router.setParams({ role: toRoleQueryParam(nextRole) });
  };

  const snackbarMessage = roleMismatchNotice || error;
  const isNotice = Boolean(roleMismatchNotice);

  return (
    <AppBackground boutique>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          style={styles.safe}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.scroll, wide && styles.scrollWide]}
          >
            {/* Cabecera con botón atrás de cristal y píldora [ 🌿 NÜVA ] */}
            <Animated.View
              entering={FadeInDown.duration(motionTokens.fastMs)
                .easing(motionTokens.easeOutCubic)
                .reduceMotion(ReduceMotion.System)}
              style={styles.topBar}
            >
              <GlassIconButton
                accessibilityLabel="Volver"
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))}
                icon={
                  <ArrowLeft
                    size={20}
                    strokeWidth={glassTokens.iconStroke}
                    color={palette.ink}
                  />
                }
              />

              <GlassCard radius={glassTokens.radii.pill} contentStyle={styles.brandPill}>
                <NovaLogo size={18} tint={palette.secondary} />
                <Text style={[styles.brandWord, { color: palette.ink }]}>NÜVA</Text>
              </GlassCard>
            </Animated.View>

            <View style={[styles.center, wide && styles.centerWide]}>
              <Animated.View
                style={[styles.banner, wide && styles.bannerWide]}
                entering={FadeInUp.duration(motionTokens.normalMs)
                  .delay(motionTokens.staggerMs)
                  .easing(motionTokens.easeOutCubic)
                  .reduceMotion(ReduceMotion.System)}
              >
                <GlassCard
                  tint={isSeller ? 'seller' : 'client'}
                  variant="container"
                  style={styles.stretch}
                  contentStyle={[
                    styles.roleBanner,
                    compact && styles.roleBannerCompact,
                    wide && styles.roleBannerWide,
                  ]}
                >
                  <Image
                    source={boutiqueArt}
                    accessible={false}
                    contentFit="cover"
                    contentPosition={wide ? 'center' : 'right'}
                    style={StyleSheet.absoluteFill}
                  />
                  <LinearGradient
                    pointerEvents="none"
                    colors={
                      palette.isDark
                        ? ['rgba(23,28,41,0.12)', 'rgba(23,28,41,0.54)', 'rgba(23,28,41,0.88)']
                        : isSeller
                          ? ['rgba(255,255,255,0.06)', 'rgba(250,251,253,0.34)', 'rgba(252,253,255,0.86)']
                          : ['rgba(255,246,242,0.06)', 'rgba(252,242,238,0.34)', 'rgba(253,247,244,0.82)']
                    }
                    locations={[0, 0.48, 1]}
                    start={wide ? { x: 0.5, y: 0.25 } : { x: 1, y: 0.5 }}
                    end={wide ? { x: 0.5, y: 1 } : { x: 0, y: 0.5 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={styles.roleBannerCopy}>
                    <View
                      style={[
                        styles.roleChip,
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
                          styles.roleChipText,
                          {
                            color: isSeller ? palette.roleSellerText : palette.roleClientText,
                          },
                        ]}
                      >
                        Modo {isSeller ? 'Vendedor' : 'Cliente'}
                      </Text>
                    </View>

                    <Text accessibilityRole="header" style={[styles.title, { color: palette.ink }]}>
                      {register ? 'Crea tu cuenta' : 'Iniciar sesión'}
                    </Text>
                    <Text style={[styles.subtitle, { color: palette.secondary }]}>
                      {register
                        ? `Regístrate como ${roleWord} para empezar en NÜVA.`
                        : isSeller
                          ? 'Publica tus productos y conversa con compradores.'
                          : 'Descubre productos y habla con sus vendedores.'}
                    </Text>
                  </View>
                </GlassCard>
              </Animated.View>

              <View style={[styles.form, wide && styles.formWide]}>
                <Animated.View
                  entering={FadeInUp.duration(motionTokens.slowMs)
                    .delay(motionTokens.staggerMs * 3)
                    .easing(motionTokens.easeOutCubic)
                    .reduceMotion(ReduceMotion.System)}
                >
                  {status === 'success' ? (
                    <GlassCard blur variant="container" contentStyle={styles.successContent}>
                      <View style={[styles.welcomeMedallion, { backgroundColor: palette.glassFillStrong, borderColor: palette.outerRim }]}>
                        <ShoppingBag size={34} strokeWidth={1.5} color={palette.roleClientText} />
                      </View>
                      <Text style={[styles.successTitle, { color: palette.ink }]}>
                        {register ? '¡Cuenta lista!' : '¡Bienvenido de nuevo!'}
                      </Text>
                      <Text style={[styles.subtitle, styles.textCenter, { color: palette.secondary }]}>
                        {roleMismatchNotice || (actualRole === 'seller'
                          ? 'Tu tienda te espera. Publica y conecta con tus clientes.'
                          : 'Ya puedes descubrir productos y conversar con vendedores.')}
                      </Text>
                      <PrimaryButton
                        variant={actualRole === 'seller' ? 'seller' : 'client'}
                        label="Entrar ahora"
                        trailing={
                          <ArrowRight
                            size={18}
                            strokeWidth={glassTokens.iconStroke}
                            color={actualRole === 'seller' ? palette.roleSellerText : palette.roleClientText}
                          />
                        }
                        onPress={goHome}
                      />
                    </GlassCard>
                  ) : (
                    <GlassCard
                      blur
                      tint={isSeller ? 'seller' : 'client'}
                      variant="container"
                      contentStyle={styles.cardContent}
                    >
                      <RoleSelector compact value={role} onChange={handleRoleChange} disabled={busy} />

                      {register ? (
                        <AppTextField
                          label="Nombre"
                          placeholder="Tu nombre"
                          value={name}
                          onChangeText={(text) => {
                            clearFeedback();
                            setName(text);
                          }}
                          Icon={User}
                          autoCapitalize="words"
                        />
                      ) : null}

                      <AppTextField
                        label="Correo electrónico"
                        placeholder="nombre@correo.com"
                        value={email}
                        onChangeText={(text) => {
                          clearFeedback();
                          setEmail(text);
                        }}
                        Icon={Mail}
                        email
                      />

                      <AppTextField
                        label="Contraseña"
                        placeholder="Mínimo 6 caracteres"
                        value={password}
                        onChangeText={(text) => {
                          clearFeedback();
                          setPassword(text);
                        }}
                        Icon={Lock}
                        secure
                        returnKeyType="go"
                        onSubmitEditing={() => {
                          void submit();
                        }}
                      />

                      {!register ? (
                        <Pressable
                          accessibilityRole="link"
                          disabled={busy}
                          onPress={() => router.push('/forgot-password')}
                          style={styles.forgotBtn}
                        >
                          <Text style={[styles.forgotText, { color: palette.secondary }]}>
                            ¿Olvidaste tu contraseña?
                          </Text>
                        </Pressable>
                      ) : null}

                      <PrimaryButton
                        variant={isSeller ? 'seller' : 'client'}
                        label={
                          busy
                            ? register
                              ? 'Creando cuenta…'
                              : 'Ingresando…'
                            : register
                              ? `Crear cuenta de ${roleWord}`
                              : 'Iniciar sesión'
                        }
                        trailing={
                          !busy ? (
                            <ArrowRight
                              size={18}
                              strokeWidth={glassTokens.iconStroke}
                              color={palette.inkOnAccent}
                            />
                          ) : undefined
                        }
                        loading={busy}
                        onPress={() => {
                          void submit();
                        }}
                        style={styles.submitBtn}
                      />
                    </GlassCard>
                  )}
                </Animated.View>

                {/* Enlaces inferiores */}
                {status === 'idle' ? (
                  <Animated.View
                    entering={FadeInUp.duration(motionTokens.normalMs)
                      .delay(motionTokens.staggerMs * 4)
                      .easing(motionTokens.easeOutCubic)
                      .reduceMotion(ReduceMotion.System)}
                    style={styles.linksBlock}
                  >
                    <Pressable
                      accessibilityRole="link"
                      disabled={busy}
                      onPress={() => {
                        const nextParam = toRoleQueryParam(role);
                        if (register) {
                          router.replace({ pathname: '/login', params: { role: nextParam } });
                        } else {
                          router.push({ pathname: '/register', params: { role: nextParam } });
                        }
                      }}
                      style={styles.switchLink}
                    >
                      <Text style={[styles.switchLinkText, { color: palette.secondary }]}>
                        {register ? '¿Ya tienes cuenta? ' : '¿No tienes cuenta? '}
                        <Text style={[styles.switchLinkAccent, { color: palette.ink }]}>
                          {register ? 'Iniciar sesión' : 'Crear cuenta'}
                        </Text>
                      </Text>
                    </Pressable>
                  </Animated.View>
                ) : null}
              </View>
            </View>
          </ScrollView>

          {/* Snackbar cristalino amable */}
          {snackbarMessage ? (
            <Animated.View
              entering={FadeInUp.duration(motionTokens.fastMs).reduceMotion(ReduceMotion.System)}
              exiting={FadeOutDown.duration(motionTokens.fastMs).reduceMotion(ReduceMotion.System)}
              accessibilityLiveRegion="polite"
              style={styles.snackbarWrap}
            >
              <GlassCard blur={false} radius={20} contentStyle={styles.snackbar}>
                {isNotice ? (
                  <Info size={18} strokeWidth={glassTokens.iconStroke} color={palette.accentText} />
                ) : (
                  <AlertCircle size={18} strokeWidth={glassTokens.iconStroke} color={palette.error} />
                )}
                <Text
                  style={[
                    styles.snackbarText,
                    { color: isNotice ? palette.ink : palette.errorText },
                  ]}
                >
                  {snackbarMessage}
                </Text>
                {!isNotice ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Cerrar aviso"
                    onPress={clearFeedback}
                    hitSlop={8}
                    style={styles.dismissBtn}
                  >
                    <X size={16} strokeWidth={glassTokens.iconStroke} color={palette.secondary} />
                  </Pressable>
                ) : null}
              </GlassCard>
            </Animated.View>
          ) : null}
        </KeyboardAvoidingView>

        <LoginWelcomeOverlay
          visible={status === 'success'}
          register={register}
          userName={sessionUser?.name || name}
          role={actualRole ?? role}
          notice={roleMismatchNotice}
          onContinue={goHome}
        />
      </SafeAreaView>
    </AppBackground>
  );
}

export { AppTextField as AuthField };

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    paddingHorizontal: spacingTokens.screenMargin,
    paddingTop: spacingTokens.xs,
    paddingBottom: spacingTokens.lg,
  },
  scrollWide: { maxWidth: 1120 },
  topBar: {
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
    justifyContent: 'space-between',
    gap: 16,
    paddingTop: spacingTokens.sm,
    paddingBottom: spacingTokens.xs,
  },
  centerWide: { flexDirection: 'row', alignItems: 'stretch', gap: 28 },
  form: { gap: 10 },
  formWide: { flex: 1, justifyContent: 'center' },
  banner: { flex: 1, minHeight: 224 },
  bannerWide: { flex: 1.15 },
  stretch: { flex: 1 },
  roleBanner: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 22,
    minHeight: 224,
    gap: 10,
  },
  roleBannerCompact: { minHeight: 184, padding: 18 },
  roleBannerWide: {
    flex: 1,
    minHeight: 500,
    flexDirection: 'column',
    padding: 30,
  },
  roleBannerCopy: {
    flex: 1,
    gap: 4,
  },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
    marginBottom: 2,
  },
  roleChipText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 11.5,
  },
  title: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 13.5,
    lineHeight: 19,
  },
  textCenter: {
    textAlign: 'center',
  },
  cardContent: {
    padding: 16,
    gap: 14,
  },
  successContent: {
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  welcomeMedallion: { width: 100, height: 100, borderRadius: 50, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  successTitle: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 28,
    lineHeight: 32,
    textAlign: 'center',
  },
  submitBtn: {
    marginTop: 4,
  },
  linksBlock: {
    alignItems: 'center',
    gap: 2,
  },
  forgotBtn: {
    minHeight: 44,
    alignSelf: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  forgotText: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 13,
  },
  switchLink: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchLinkText: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 13.5,
  },
  switchLinkAccent: {
    fontFamily: typographyTokens.bodySemiBold,
    textDecorationLine: 'underline',
  },
  snackbarWrap: {
    position: 'absolute',
    left: spacingTokens.screenMargin,
    right: spacingTokens.screenMargin,
    bottom: spacingTokens.md,
    maxWidth: 460,
    alignSelf: 'center',
  },
  snackbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacingTokens.sm,
    paddingVertical: 14,
  },
  snackbarText: {
    flex: 1,
    fontFamily: typographyTokens.bodyMedium,
    fontSize: typographyTokens.scale.chat,
    lineHeight: typographyTokens.lineHeight.chat,
  },
  dismissBtn: {
    padding: 4,
  },
});
