import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Send } from 'lucide-react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { glassTokens, motionTokens, spacingTokens, typographyTokens, useNuvaTheme } from '../theme';

interface ChatInputProps {
  value: string;
  onChangeText: (value: string) => void;
  onSend: () => void;
  placeholder?: string;
}

export function ChatInput({
  value,
  onChangeText,
  onSend,
  placeholder = 'Escribe un mensaje…',
}: ChatInputProps) {
  const { palette } = useNuvaTheme();
  const [focused, setFocused] = useState(false);
  const sendScale = useSharedValue(1);
  const canSend = value.trim().length > 0;

  const sendStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendScale.get() }],
  }));

  return (
    <View
      style={[
        styles.outer,
        palette.shadowCard,
        {
          backgroundColor: palette.violetHairline,
          borderColor: focused ? palette.focusBorder : 'transparent',
        },
      ]}
    >
      <LinearGradient
        pointerEvents="none"
        colors={focused ? palette.accentGradient : palette.borderGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFill, { borderRadius: glassTokens.radii.pill }]}
      />

      <View
        style={[
          styles.inner,
          { backgroundColor: focused ? palette.glassInputFocused : palette.glassFillStrong },
        ]}
      >
        {Platform.OS !== 'android' ? (
          <BlurView
            pointerEvents="none"
            intensity={glassTokens.blurIntensity}
            tint={palette.isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={palette.placeholder}
          accessibilityLabel="Escribir mensaje"
          maxLength={4000}
          multiline
          style={[styles.input, { color: palette.ink }]}
        />

        <Pressable
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel="Enviar mensaje"
          accessibilityState={{ disabled: !canSend }}
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
            onSend();
          }}
          onPressIn={() => {
            sendScale.set(
              withTiming(motionTokens.pressScale, {
                duration: 100,
                reduceMotion: ReduceMotion.System,
              }),
            );
          }}
          onPressOut={() => {
            sendScale.set(
              withSpring(1, { ...motionTokens.springSnappy, reduceMotion: ReduceMotion.System }),
            );
          }}
        >
          <Animated.View
            style={[
              styles.sendBtn,
              canSend && palette.shadowViolet,
              !canSend && { backgroundColor: palette.accentSoft, opacity: 0.55 },
              sendStyle,
            ]}
          >
            {canSend ? (
              <LinearGradient
                pointerEvents="none"
                colors={palette.accentGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
            ) : null}
            <Send
              size={18}
              strokeWidth={glassTokens.iconStroke}
              color={canSend ? palette.inkOnAccent : palette.accentText}
            />
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: glassTokens.radii.pill,
    padding: 1,
  },
  inner: {
    minHeight: 56,
    borderRadius: glassTokens.radii.pill,
    paddingLeft: spacingTokens.md - 4,
    paddingRight: 6,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    overflow: 'hidden',
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 108,
    paddingTop: 11,
    paddingBottom: 11,
    fontFamily: typographyTokens.bodyRegular,
    fontSize: typographyTokens.scale.chat,
  },
  sendBtn: {
    width: glassTokens.touchMin,
    height: glassTokens.touchMin,
    borderRadius: glassTokens.radii.pill,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
