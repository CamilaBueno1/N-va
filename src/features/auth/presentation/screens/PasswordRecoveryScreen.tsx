import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import { ArrowLeft, ArrowRight, Lock, Mail } from 'lucide-react-native';
import { container } from '../../../../di/container';
import {
  glassTokens,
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
} from '../../../../core/widgets';

const web = Platform.OS === 'web';
const backToLogin = () => router.replace('/login');

export default function PasswordRecoveryScreen({ reset = false }: { reset?: boolean }) {
  const { palette } = useNuvaTheme();
  const incomingUrl = Linking.useLinkingURL();
  const [initialWebUrl] = useState(() => (web ? globalThis.location?.href ?? '' : ''));
  const callback = web ? initialWebUrl : incomingUrl;
  const [phase, setPhase] = useState<'checking' | 'ready' | 'invalid' | 'done'>(
    reset ? 'checking' : 'ready',
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const latestLink = useRef<{ url: string; verified: Promise<void> } | undefined>(undefined);

  useEffect(() => {
    if (!reset) return;
    let active = true;
    const open = async () => {
      try {
        const url = callback || (await Linking.getInitialURL()) || '';
        if (!active) return;
        if (latestLink.current?.url !== url) {
          latestLink.current = { url, verified: container.passwordRecovery.open.execute(url) };
        }
        await latestLink.current.verified;
        if (!active) return;
        setPhase('ready');
      } catch {
        if (active) setPhase('invalid');
      } finally {
        if (active && web && globalThis.location && globalThis.history) {
          globalThis.history.replaceState(
            globalThis.history.state,
            '',
            globalThis.location.pathname,
          );
        }
      }
    };
    void open();
    return () => {
      active = false;
    };
  }, [callback, reset]);

  const submit = async () => {
    if (pending || phase !== 'ready') return;
    setError('');
    setPending(true);
    try {
      if (reset) {
        await container.passwordRecovery.update.execute(password, confirmation);
        setPassword('');
        setConfirmation('');
      } else {
        const redirectTo = process.env.EXPO_PUBLIC_PASSWORD_RESET_URL?.trim() ?? '';
        await container.passwordRecovery.request.execute(email, redirectTo);
      }
      setPhase('done');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo completar la solicitud.');
    } finally {
      setPending(false);
    }
  };

  return (
    <AppBackground boutique>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          style={styles.safe}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
            <GlassIconButton
              blur
              accessibilityLabel="Volver al ingreso"
              onPress={backToLogin}
              icon={<ArrowLeft size={20} strokeWidth={glassTokens.iconStroke} color={palette.ink} />}
            />

            <View style={styles.body}>
              <View style={styles.heading}>
                <Text accessibilityRole="header" style={[styles.title, { color: palette.ink }]}>
                  {reset ? 'Nueva contraseña' : 'Recuperar contraseña'}
                </Text>
                <Text style={[styles.subtitle, { color: palette.secondary }]}>
                  {reset
                    ? 'Elige una nueva contraseña segura para tu cuenta.'
                    : 'Te enviaremos un enlace de recuperación a tu correo.'}
                </Text>
              </View>

              <GlassCard blur variant="container" contentStyle={styles.card}>
                {phase === 'checking' ? (
                  <Text accessibilityLiveRegion="polite" style={[styles.subtitle, { color: palette.secondary }]}>
                    Verificando enlace…
                  </Text>
                ) : null}

                {phase === 'invalid' ? (
                  <>
                    <Text accessibilityLiveRegion="polite" style={[styles.subtitle, { color: palette.secondary }]}>
                      El enlace venció o no es válido. Solicita uno nuevo.
                    </Text>
                    <PrimaryButton
                      label="Solicitar otro enlace"
                      onPress={() => router.replace('/forgot-password')}
                    />
                  </>
                ) : null}

                {phase === 'done' ? (
                  <>
                    <Text accessibilityLiveRegion="polite" style={[styles.subtitle, { color: palette.secondary }]}>
                      {reset
                        ? 'Tu contraseña se actualizó. Ya puedes iniciar sesión.'
                        : 'Si el correo está registrado, recibirás un enlace en breve.'}
                    </Text>
                    <PrimaryButton label="Ir al inicio de sesión" onPress={backToLogin} />
                  </>
                ) : null}

                {phase === 'ready' ? (
                  <>
                    {reset ? (
                      <>
                        <AppTextField
                          label="Nueva contraseña"
                          value={password}
                          onChangeText={setPassword}
                          Icon={Lock}
                          secure
                        />
                        <AppTextField
                          label="Confirma tu contraseña"
                          value={confirmation}
                          onChangeText={setConfirmation}
                          Icon={Lock}
                          secure
                        />
                      </>
                    ) : (
                      <AppTextField
                        label="Correo electrónico"
                        value={email}
                        onChangeText={setEmail}
                        Icon={Mail}
                        email
                      />
                    )}
                    {error ? (
                      <Text accessibilityLiveRegion="polite" style={[styles.error, { color: palette.errorText }]}>
                        {error}
                      </Text>
                    ) : null}
                    <PrimaryButton
                      label={
                        pending
                          ? reset
                            ? 'Guardando…'
                            : 'Enviando…'
                          : reset
                            ? 'Guardar contraseña'
                            : 'Enviar enlace'
                      }
                      loading={pending}
                      trailing={
                        <ArrowRight
                          size={18}
                          strokeWidth={glassTokens.iconStroke}
                          color={palette.inkOnAccent}
                        />
                      }
                      onPress={() => {
                        void submit();
                      }}
                    />
                  </>
                ) : null}
              </GlassCard>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    paddingHorizontal: spacingTokens.screenMargin,
    paddingTop: spacingTokens.xs,
    paddingBottom: spacingTokens.lg,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    gap: spacingTokens.md,
    paddingVertical: spacingTokens.md,
  },
  heading: {
    gap: spacingTokens.xs,
  },
  title: {
    fontFamily: typographyTokens.displayFont,
    fontSize: typographyTokens.scale.h1,
    lineHeight: typographyTokens.lineHeight.h1,
  },
  subtitle: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: typographyTokens.scale.chat,
    lineHeight: typographyTokens.lineHeight.chat,
  },
  card: {
    padding: spacingTokens.md,
    gap: spacingTokens.sm,
  },
  error: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: typographyTokens.scale.chat,
  },
});
