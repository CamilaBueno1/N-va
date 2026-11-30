import React, { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { Eye, EyeOff, type LucideIcon } from 'lucide-react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { glassTokens, motionTokens, spacingTokens, typographyTokens, useNuvaTheme } from '../theme';

export interface AppTextFieldProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (value: string) => void;
  Icon?: LucideIcon;
  secure?: boolean;
  email?: boolean;
  multiline?: boolean;
  keyboardType?: TextInputProps['keyboardType'];
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: () => void;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  trailing?: React.ReactNode;
  accessibilityLabel?: string;
}

export function AppTextField({
  label,
  placeholder,
  value,
  onChangeText,
  Icon,
  secure = false,
  email = false,
  multiline = false,
  keyboardType,
  returnKeyType,
  onSubmitEditing,
  autoCapitalize,
  trailing,
  accessibilityLabel,
}: AppTextFieldProps) {
  const { palette } = useNuvaTheme();
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const focusProgress = useSharedValue(0);

  useEffect(() => {
    focusProgress.set(
      withTiming(focused ? 1 : 0, {
        duration: motionTokens.fastMs,
        easing: motionTokens.easeOutCubic,
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [focusProgress, focused]);

  const focusRimStyle = useAnimatedStyle(() => ({
    opacity: focusProgress.get(),
  }));

  const VisibilityIcon = visible ? EyeOff : Eye;

  return (
    <View style={styles.group}>
      {label ? (
        <Text
          style={[
            styles.label,
            { color: focused ? palette.accentText : palette.secondary },
          ]}
        >
          {label}
        </Text>
      ) : null}

      <View
        style={[
          styles.field,
          multiline && styles.fieldMultiline,
          {
            backgroundColor: focused ? palette.glassInputFocused : palette.glassInput,
            borderColor: palette.borderGradient[0],
          },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            styles.focusBorder,
            {
              borderColor: palette.focusBorder,
              boxShadow: `0px 0px 0px 3px ${palette.accentSoft}`,
            },
            focusRimStyle,
          ]}
        />

        {Icon ? (
          <Icon
            size={18}
            strokeWidth={glassTokens.iconStroke}
            color={focused ? palette.accentText : palette.secondary}
          />
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder ?? label}
          placeholderTextColor={palette.placeholder}
          accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          secureTextEntry={secure && !visible}
          multiline={multiline}
          autoCapitalize={autoCapitalize ?? (email || secure ? 'none' : 'sentences')}
          autoCorrect={!email && !secure}
          keyboardType={keyboardType ?? (email ? 'email-address' : 'default')}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          style={[
            styles.input,
            multiline && styles.inputMultiline,
            { color: palette.ink },
          ]}
        />

        {secure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            onPress={() => setVisible((prev) => !prev)}
            style={styles.toggleBtn}
          >
            <VisibilityIcon
              size={18}
              strokeWidth={glassTokens.iconStroke}
              color={focused ? palette.accentText : palette.secondary}
            />
          </Pressable>
        ) : (
          trailing
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 6,
  },
  label: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: typographyTokens.scale.caption,
    lineHeight: typographyTokens.lineHeight.caption,
  },
  field: {
    minHeight: 52,
    borderRadius: glassTokens.radii.field,
    borderWidth: 1,
    paddingLeft: spacingTokens.sm,
    paddingRight: spacingTokens.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fieldMultiline: {
    minHeight: 104,
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingRight: spacingTokens.sm,
  },
  focusBorder: {
    borderRadius: glassTokens.radii.field,
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    paddingVertical: 0,
    paddingRight: spacingTokens.xs,
    fontFamily: typographyTokens.bodyMedium,
    fontSize: typographyTokens.scale.body,
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  toggleBtn: {
    width: glassTokens.touchMin,
    height: glassTokens.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
