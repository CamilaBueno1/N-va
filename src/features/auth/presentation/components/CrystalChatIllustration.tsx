import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, LinearGradient as SvgLinear, Path, RadialGradient, Stop } from 'react-native-svg';
import { useIsFocused } from 'expo-router';
import Animated, {
  cancelAnimation,
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { glassTokens, motionTokens, typographyTokens, useNuvaTheme } from '../../../../core/theme';

const MESSAGE_ONE = '¿Sigue disponible?';
const MESSAGE_TWO = '¡Sí! Te envío fotos';

export function CrystalChatIllustration({ compact = false }: { compact?: boolean }) {
  const { palette } = useNuvaTheme();
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const float = useSharedValue(0);

  const [typedOne, setTypedOne] = useState(reduceMotion ? MESSAGE_ONE : '');
  const [typedTwo, setTypedTwo] = useState(reduceMotion ? MESSAGE_TWO : '');
  const [showSecond, setShowSecond] = useState(reduceMotion);

  useEffect(() => {
    if (!focused || reduceMotion) {
      cancelAnimation(float);
      return;
    }
    float.set(
      withRepeat(
        withTiming(1, {
          duration: motionTokens.floatLoopMs,
          easing: motionTokens.easeInOutSine,
        }),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(float);
  }, [float, focused, reduceMotion]);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    if (!focused) return;

    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const runSequence = () => {
      if (cancelled) return;
      setTypedOne('');
      setTypedTwo('');
      setShowSecond(false);

      for (let i = 1; i <= MESSAGE_ONE.length; i += 1) {
        timers.push(
          setTimeout(() => {
            if (!cancelled) setTypedOne(MESSAGE_ONE.slice(0, i));
          }, 220 + i * 38),
        );
      }

      const startTwo = 220 + MESSAGE_ONE.length * 38 + 340;
      timers.push(
        setTimeout(() => {
          if (!cancelled) setShowSecond(true);
        }, startTwo),
      );

      for (let j = 1; j <= MESSAGE_TWO.length; j += 1) {
        timers.push(
          setTimeout(() => {
            if (!cancelled) setTypedTwo(MESSAGE_TWO.slice(0, j));
          }, startTwo + 90 + j * 36),
        );
      }

      const cycleEnd = startTwo + 90 + MESSAGE_TWO.length * 36 + 4200;
      timers.push(
        setTimeout(() => {
          runSequence();
        }, cycleEnd),
      );
    };

    runSequence();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [focused, reduceMotion]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -8 * float.get() }],
  }));

  const firstText = reduceMotion ? MESSAGE_ONE : typedOne;
  const secondText = reduceMotion ? MESSAGE_TWO : typedTwo;
  const secondVisible = reduceMotion || showSecond;
  const stageHeight = compact ? 204 : 236;
  const svgSize = compact ? 186 : 214;

  return (
    <View
      accessibilityLabel="Conversación en tiempo real: ¿Sigue disponible? ¡Sí! Te envío fotos"
      style={[styles.stage, { height: stageHeight }]}
    >
      <Animated.View style={[styles.crystalWrap, floatStyle]}>
        <Svg width={svgSize} height={svgSize} viewBox="0 0 220 220">
          <Defs>
            <RadialGradient id="crystalAmbient" cx="50%" cy="48%" rx="50%" ry="50%">
              <Stop offset="0%" stopColor={palette.accent} stopOpacity="0.18" />
              <Stop offset="62%" stopColor={palette.blobIce} stopOpacity="0.24" />
              <Stop offset="100%" stopColor={palette.blobLavender} stopOpacity="0" />
            </RadialGradient>
            <SvgLinear id="crystalBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={palette.isDark ? '0.18' : '0.82'} />
              <Stop offset="48%" stopColor="#F2EEFF" stopOpacity={palette.isDark ? '0.09' : '0.52'} />
              <Stop offset="100%" stopColor="#E6F2FF" stopOpacity={palette.isDark ? '0.14' : '0.66'} />
            </SvgLinear>
            <SvgLinear id="crystalRim" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <Stop offset="52%" stopColor="#C8BFFF" stopOpacity="0.55" />
              <Stop offset="100%" stopColor="#BEE3FF" stopOpacity="0.42" />
            </SvgLinear>
            <SvgLinear id="crystalGlint" x1="0%" y1="0%" x2="80%" y2="80%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </SvgLinear>
          </Defs>

          <Circle cx="110" cy="110" r="98" fill="url(#crystalAmbient)" />

          <Path
            d="M52 54 H168 C184.5 54 198 67.5 198 84 V130 C198 146.5 184.5 160 168 160 H98 L68 182 C64.5 184.5 60 182 60 177.5 V160 H52 C35.5 160 22 146.5 22 130 V84 C22 67.5 35.5 54 52 54 Z"
            fill="url(#crystalBody)"
            stroke="url(#crystalRim)"
            strokeWidth="1.6"
          />

          <Path
            d="M46 66 H156 C168 66 178 74 180 84 C156 76 92 76 38 96 C36 80 39 66 46 66 Z"
            fill="url(#crystalGlint)"
          />
        </Svg>

        <View style={styles.bubblesOverlay} pointerEvents="none">
          <Animated.View
            entering={FadeIn.duration(motionTokens.normalMs).reduceMotion(ReduceMotion.System)}
            style={[
              styles.miniBubble,
              styles.miniBubbleLeft,
              palette.shadowCard,
              {
                backgroundColor: palette.glassFillStrong,
                borderColor: palette.borderGradient[0],
              },
            ]}
          >
            {Platform.OS !== 'android' ? (
              <BlurView
                intensity={glassTokens.blurIntensity}
                tint={palette.isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
            ) : null}
            <LinearGradient
              colors={palette.specular}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={[styles.miniBubbleText, { color: palette.ink }]}>
              {firstText || ' '}
            </Text>
          </Animated.View>

          {secondVisible ? (
            <Animated.View
              entering={FadeIn.duration(motionTokens.fastMs).reduceMotion(ReduceMotion.System)}
              style={[
                styles.miniBubble,
                styles.miniBubbleRight,
                palette.shadowCard,
                {
                  backgroundColor: palette.glassFillStrong,
                  borderColor: 'rgba(139, 123, 255, 0.28)',
                },
              ]}
            >
              {Platform.OS !== 'android' ? (
                <BlurView
                  intensity={glassTokens.blurIntensity}
                  tint={palette.isDark ? 'dark' : 'light'}
                  style={StyleSheet.absoluteFill}
                />
              ) : null}
              <LinearGradient
                colors={[palette.accentSoft, 'rgba(255, 255, 255, 0.12)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <Text style={[styles.miniBubbleText, { color: palette.accentText }]}>
                {secondText || ' '}
              </Text>
            </Animated.View>
          ) : (
            <View style={styles.placeholderSlot} />
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  crystalWrap: {
    width: 268,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubblesOverlay: {
    position: 'absolute',
    width: '100%',
    paddingHorizontal: 8,
    gap: 10,
    top: '24%',
  },
  miniBubble: {
    minHeight: 38,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  miniBubbleLeft: {
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 6,
    maxWidth: '82%',
  },
  miniBubbleRight: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: 6,
    maxWidth: '82%',
  },
  miniBubbleText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: typographyTokens.scale.chat,
    lineHeight: typographyTokens.lineHeight.chat,
  },
  placeholderSlot: {
    height: 38,
  },
});
