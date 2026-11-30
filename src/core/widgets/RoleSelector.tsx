import React, { useEffect, useState } from 'react';
import { type LayoutChangeEvent, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Check, ShoppingBag, Store } from 'lucide-react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  ZoomIn,
} from 'react-native-reanimated';
import type { UserRole } from '../../features/auth/domain/entities/User';
import { glassTokens, motionTokens, spacingTokens, typographyTokens, useNuvaTheme } from '../theme';

interface RoleSelectorProps {
  value: UserRole;
  onChange: (role: UserRole) => void;
  compact?: boolean;
  disabled?: boolean;
}

const OPTIONS: readonly {
  role: UserRole;
  label: string;
  Icon: typeof ShoppingBag;
}[] = [
  { role: 'client', label: 'Cliente', Icon: ShoppingBag },
  { role: 'seller', label: 'Vendedor', Icon: Store },
];

export function RoleSelector({
  value,
  onChange,
  compact = false,
  disabled = false,
}: RoleSelectorProps) {
  const { palette } = useNuvaTheme();
  const [trackWidth, setTrackWidth] = useState(0);
  const progress = useSharedValue(value === 'seller' ? 1 : 0);

  useEffect(() => {
    progress.set(
      withSpring(value === 'seller' ? 1 : 0, {
        ...motionTokens.springGentle,
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [progress, value]);

  const padding = 4;
  const pillWidth = trackWidth > 0 ? (trackWidth - padding * 2) / 2 : 0;

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.get() * pillWidth }],
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width);
  };

  const activeGradient = value === 'seller' ? palette.roleSellerCard : palette.roleClientCard;
  const activeBorder = value === 'seller' ? palette.roleSellerBorder : palette.roleClientBorder;
  const activeShadow = value === 'seller' ? palette.shadowSeller : palette.shadowClient;

  return (
    <View
      onLayout={onLayout}
      accessibilityRole="radiogroup"
      accessibilityLabel="Seleccionar rol de cuenta"
      style={[
        styles.outer,
        palette.shadowCard,
        {
          borderRadius: glassTokens.radii.pill,
          backgroundColor: palette.outerRim,
        },
      ]}
    >
      <LinearGradient
        pointerEvents="none"
        colors={palette.borderGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFill, { borderRadius: glassTokens.radii.pill }]}
      />
      <View
        style={[
          styles.track,
          compact && styles.trackCompact,
          { backgroundColor: palette.glassFillStrong },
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

        {pillWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.activePill,
              activeShadow,
              {
                width: pillWidth,
                backgroundColor: palette.glassSimulated,
                borderColor: activeBorder,
                top: padding,
                bottom: padding,
                left: padding,
              },
              indicatorStyle,
            ]}
          >
            <LinearGradient
              colors={activeGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.pillInnerBevel} />
          </Animated.View>
        ) : null}

        {OPTIONS.map(({ role, label, Icon }) => {
          const selected = value === role;
          const roleTint = role === 'seller' ? palette.roleSellerText : palette.roleClientText;
          return (
            <Pressable
              key={role}
              disabled={disabled}
              accessibilityRole="radio"
              accessibilityLabel={`Rol ${label}`}
              accessibilityState={{ checked: selected, disabled }}
              onPress={() => {
                if (role !== value) {
                  void Haptics.selectionAsync().catch(() => undefined);
                  onChange(role);
                }
              }}
              style={[styles.option, compact && styles.optionCompact]}
            >
              <Icon
                size={compact ? 16 : 18}
                strokeWidth={glassTokens.iconStroke}
                color={roleTint}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.label,
                  {
                    color: selected ? roleTint : palette.ink,
                  },
                ]}
              >
                {label}
              </Text>
              {selected ? (
                <Animated.View
                  key={`check-${role}`}
                  entering={ZoomIn.duration(motionTokens.fastMs).reduceMotion(ReduceMotion.System)}
                  style={styles.checkBadge}
                >
                  <Check size={12} strokeWidth={2.5} color={roleTint} />
                </Animated.View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    padding: 1.6,
  },
  track: {
    flexDirection: 'row',
    minHeight: 54,
    padding: 4,
    borderRadius: glassTokens.radii.pill,
    overflow: 'hidden',
  },
  trackCompact: {
    minHeight: 48,
  },
  activePill: {
    position: 'absolute',
    borderWidth: 1,
    borderRadius: glassTokens.radii.pill,
    overflow: 'hidden',
  },
  pillInnerBevel: {
    position: 'absolute',
    top: 2,
    left: 3,
    right: 3,
    bottom: 2,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  option: {
    flex: 1,
    minHeight: glassTokens.touchMin - 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacingTokens.xs,
    paddingHorizontal: spacingTokens.sm,
    zIndex: 1,
  },
  optionCompact: {
    paddingHorizontal: 8,
    gap: 6,
  },
  label: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: typographyTokens.scale.chat,
  },
  checkBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
