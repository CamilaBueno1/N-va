import React, { type ComponentProps, useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { glassTokens, motionTokens, spacingTokens, typographyTokens, useNuvaTheme } from '../theme';

export type FloatingGlassNavBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>['tabBar']>
>[0];

function NavBarItem({
  routeKey,
  options,
  selected,
  onPress,
  onLongPress,
}: {
  routeKey: string;
  options: NonNullable<FloatingGlassNavBarProps['descriptors'][string]>['options'];
  selected: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const { palette } = useNuvaTheme();
  const scale = useSharedValue(selected ? 1.12 : 1);
  const badgeScale = useSharedValue(1);
  const rawBadge = options.tabBarBadge;

  useEffect(() => {
    scale.set(
      withSpring(selected ? 1.12 : 1, {
        ...motionTokens.springSnappy,
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [scale, selected]);

  useEffect(() => {
    if (rawBadge === undefined || rawBadge === 0 || rawBadge === '') return;
    badgeScale.set(
      withSequence(
        withTiming(1.26, { duration: 150, easing: motionTokens.easeOutCubic, reduceMotion: ReduceMotion.System }),
        withSpring(1, { ...motionTokens.springSnappy, reduceMotion: ReduceMotion.System }),
      ),
    );
  }, [badgeScale, rawBadge]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }, { translateY: selected ? -1 : 0 }],
  }));

  const badgeAnim = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.get() }],
  }));

  const iconColor = selected ? palette.accentText : palette.secondary;

  return (
    <Pressable
      key={routeKey}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={options.tabBarAccessibilityLabel ?? options.title}
      onPress={() => {
        void Haptics.selectionAsync().catch(() => undefined);
        onPress();
      }}
      onLongPress={onLongPress}
      style={({ pressed }) => [styles.tab, pressed && styles.tabPressed]}
    >
      <View style={styles.iconSlot}>
        {selected ? (
          <Animated.View
            entering={ZoomIn.duration(motionTokens.fastMs).reduceMotion(ReduceMotion.System)}
            style={[
              styles.halo,
              {
                backgroundColor: palette.accentSoft,
                borderColor: 'rgba(139, 123, 255, 0.26)',
              },
            ]}
          />
        ) : null}

        <Animated.View style={[styles.glyph, iconStyle]}>
          {options.tabBarIcon?.({ focused: selected, size: 20, color: iconColor })}
        </Animated.View>

        {rawBadge !== undefined && rawBadge !== 0 && rawBadge !== '' ? (
          <Animated.View
            style={[
              styles.badge,
              { backgroundColor: palette.accentText },
              badgeAnim,
            ]}
          >
            <Text style={[styles.badgeText, { color: palette.inkOnAccent }]}>
              {String(rawBadge)}
            </Text>
          </Animated.View>
        ) : null}
      </View>

      <Text
        numberOfLines={1}
        style={[
          styles.label,
          {
            color: selected ? palette.accentText : palette.secondary,
            fontFamily: selected ? typographyTokens.bodySemiBold : typographyTokens.bodyMedium,
          },
        ]}
      >
        {options.title}
      </Text>
    </Pressable>
  );
}

export function FloatingGlassNavBar({
  state,
  descriptors,
  insets,
  navigateToTab,
  emitter,
}: FloatingGlassNavBarProps) {
  const { palette } = useNuvaTheme();
  const routes = state.routes.filter((route) => descriptors[route.key]?.options.tabBarIcon);
  const currentKey = state.routes[state.index]?.key;
  if (!routes.some(({ key }) => key === currentKey)) return null;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.outer,
        { paddingBottom: Math.max(insets.bottom, spacingTokens.sm) },
      ]}
    >
      <View
        style={[
          styles.borderFrame,
          palette.shadowNav,
          { backgroundColor: palette.violetHairline },
        ]}
      >
        <LinearGradient
          pointerEvents="none"
          colors={palette.borderGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: glassTokens.radii.container }]}
        />

        <View style={[styles.bar, { backgroundColor: palette.glassFillStrong }]}>
          {Platform.OS !== 'android' ? (
            <BlurView
              pointerEvents="none"
              intensity={glassTokens.blurIntensity}
              tint={palette.isDark ? 'dark' : 'light'}
              style={StyleSheet.absoluteFill}
            />
          ) : null}

          <LinearGradient
            pointerEvents="none"
            colors={palette.specular}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.7, y: 0.5 }}
            style={styles.specular}
          />

          {routes.map((route) => {
            const options = descriptors[route.key]?.options;
            if (!options) return null;
            const selected = route.key === currentKey;
            return (
              <NavBarItem
                key={route.key}
                routeKey={route.key}
                options={options}
                selected={selected}
                onPress={() => {
                  const event = emitter.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!selected && !event.defaultPrevented) {
                    navigateToTab(route.key);
                  }
                }}
                onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacingTokens.md,
    paddingTop: spacingTokens.xs,
  },
  borderFrame: {
    width: '100%',
    maxWidth: 580,
    alignSelf: 'center',
    borderRadius: glassTokens.radii.container,
    padding: 1,
  },
  bar: {
    flexDirection: 'row',
    minHeight: 66,
    borderRadius: glassTokens.radii.container - 1,
    paddingHorizontal: 6,
    overflow: 'hidden',
  },
  specular: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 22,
  },
  tab: {
    flex: 1,
    minHeight: glassTokens.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 6,
  },
  tabPressed: {
    opacity: 0.78,
  },
  iconSlot: {
    width: 48,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 46,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
  },
  glyph: {
    zIndex: 1,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  badgeText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 10,
  },
  label: {
    fontSize: 11,
  },
});
