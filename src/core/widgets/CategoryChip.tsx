import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import type { LucideIcon } from 'lucide-react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { glassTokens, motionTokens, spacingTokens, typographyTokens, useNuvaTheme } from '../theme';

export interface CategoryChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  Icon?: LucideIcon;
}

export function CategoryChip({ label, selected, onPress, Icon }: CategoryChipProps) {
  const { palette } = useNuvaTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Categoría ${label}`}
      accessibilityState={{ selected }}
      onPress={() => {
        void Haptics.selectionAsync().catch(() => undefined);
        onPress();
      }}
      onPressIn={() => {
        scale.set(
          withTiming(motionTokens.pressScale, {
            duration: 110,
            easing: motionTokens.easeOutCubic,
            reduceMotion: ReduceMotion.System,
          }),
        );
      }}
      onPressOut={() => {
        scale.set(withSpring(1, { ...motionTokens.springSnappy, reduceMotion: ReduceMotion.System }));
      }}
      style={styles.touchTarget}
    >
      <Animated.View
        style={[
          styles.outer,
          selected ? palette.shadowViolet : palette.shadowCard,
          { backgroundColor: palette.violetHairline },
          animatedStyle,
        ]}
      >
        <LinearGradient
          pointerEvents="none"
          colors={selected ? palette.accentGradient : palette.borderGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: glassTokens.radii.pill }]}
        />
        <View
          style={[
            styles.inner,
            {
              backgroundColor: selected ? 'transparent' : palette.glassSimulated,
            },
          ]}
        >
          {selected ? (
            <LinearGradient
              pointerEvents="none"
              colors={palette.accentGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          ) : null}
          {Icon ? (
            <Icon
              size={15}
              strokeWidth={glassTokens.iconStroke}
              color={selected ? palette.inkOnAccent : palette.ink}
            />
          ) : null}
          <Text
            style={[
              styles.label,
              { color: selected ? palette.inkOnAccent : palette.ink },
            ]}
          >
            {label}
          </Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touchTarget: {
    minHeight: glassTokens.touchMin,
    justifyContent: 'center',
  },
  outer: {
    borderRadius: glassTokens.radii.pill,
    padding: 1,
  },
  inner: {
    minHeight: 40,
    borderRadius: glassTokens.radii.pill,
    paddingHorizontal: spacingTokens.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    overflow: 'hidden',
  },
  label: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: typographyTokens.scale.chat,
  },
});
