import React from 'react';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { PlayfairDisplay_500Medium, PlayfairDisplay_500Medium_Italic } from '@expo-google-fonts/playfair-display';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import {
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { useRestoreSession } from '../src/features/auth/presentation/hooks/useRestoreSession';
import { NovaLogo } from '../src/shared/presentation/components/NovaLogo';
import { glassTokens, lightPalette, spacingTokens, typographyTokens, useNuvaTheme } from '../src/core/theme';

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={styles.errorPage}>
      <Text accessibilityRole="header" style={styles.errorTitle}>No se pudo abrir NÜVA</Text>
      <Text style={styles.errorText}>Vuelve a cargar la pantalla para continuar.</Text>
      {__DEV__ ? <Text selectable style={styles.errorText}>{error.message}</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Reintentar carga"
        onPress={() => {
          void retry();
        }}
        style={styles.retry}
      >
        <Text style={styles.retryText}>Reintentar</Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  const { palette } = useNuvaTheme();
  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_500Medium,
    PlayfairDisplay_500Medium_Italic,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  useRestoreSession();

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.loadingPage} accessibilityLabel="Cargando NÜVA">
        <StatusBar style="dark" />
        <NovaLogo size={42} tint={lightPalette.accentText} />
        <Text style={styles.brandWord}>NÜVA</Text>
        <ActivityIndicator color={lightPalette.accentText} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.flex}>
      <StatusBar style={palette.isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: palette.background[0] },
        }}
      />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  loadingPage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: lightPalette.background[0],
    padding: spacingTokens.md,
    gap: 12,
  },
  brandWord: {
    color: lightPalette.ink,
    fontSize: typographyTokens.scale.h2,
    fontWeight: '700',
    letterSpacing: 4,
  },
  errorPage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: lightPalette.background[0],
    padding: spacingTokens.md,
    gap: 12,
  },
  errorTitle: {
    color: lightPalette.ink,
    fontSize: typographyTokens.scale.h1,
    fontWeight: '700',
    textAlign: 'center',
  },
  errorText: {
    color: lightPalette.secondary,
    fontSize: typographyTokens.scale.chat,
    textAlign: 'center',
  },
  retry: {
    minHeight: glassTokens.touchMin,
    backgroundColor: lightPalette.accentText,
    paddingHorizontal: spacingTokens.md,
    borderRadius: glassTokens.radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacingTokens.xs,
  },
  retryText: {
    color: lightPalette.inkOnAccent,
    fontWeight: '600',
    fontSize: typographyTokens.scale.body,
  },
});
