import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ArrowRight, Sparkles } from 'lucide-react-native';
import { useIsFocused } from 'expo-router';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import type { Product } from '../../features/products/domain/entities/Product';
import { ProductPhoto } from '../../features/products/presentation/components/ProductPhoto';
import { glassTokens, motionTokens, spacingTokens, typographyTokens, useNuvaTheme } from '../theme';
import { GlassCard } from './GlassCard';

interface PromoBannerProps {
  product?: Product | null;
  onPress: () => void;
}

export function PromoBanner({ product, onPress }: PromoBannerProps) {
  const { palette } = useNuvaTheme();
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const float = useSharedValue(0);

  useEffect(() => {
    if (!focused || reduceMotion) {
      cancelAnimation(float);
      return;
    }
    float.set(
      withRepeat(
        withTiming(1, { duration: motionTokens.floatLoopMs, easing: motionTokens.easeInOutSine }),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(float);
  }, [float, focused, reduceMotion]);

  const photoMotion = useAnimatedStyle(() => ({
    transform: [{ translateY: -5 * float.get() }],
  }));

  const title = product ? product.name : 'Piezas verificadas con chat directo';
  const subtitle = product
    ? `Pregunta a ${product.sellerName} en tiempo real`
    : 'Consulta disponibilidad y fotos al instante';

  return (
    <GlassCard
      blur
      onPress={onPress}
      accessibilityLabel={`Destacado: ${title}`}
      contentStyle={styles.banner}
    >
      <View style={styles.copy}>
        <View style={[styles.tag, { backgroundColor: palette.accentSoft }]}>
          <Sparkles size={12} strokeWidth={glassTokens.iconStroke} color={palette.accentText} />
          <Text style={[styles.tagText, { color: palette.accentText }]}>Destacado</Text>
        </View>

        <Text numberOfLines={2} style={[styles.title, { color: palette.ink }]}>
          {title}
        </Text>

        <Text numberOfLines={1} style={[styles.subtitle, { color: palette.secondary }]}>
          {subtitle}
        </Text>

        <View style={styles.ctaRow}>
          {product ? (
            <Text style={[styles.price, { color: palette.accentText }]}>
              ${product.price.toFixed(2)}
            </Text>
          ) : null}
          <View style={[styles.ctaPill, { backgroundColor: palette.accentSoft }]}>
            <Text style={[styles.ctaText, { color: palette.accentText }]}>Ver pieza</Text>
            <ArrowRight size={14} strokeWidth={glassTokens.iconStroke} color={palette.accentText} />
          </View>
        </View>
      </View>

      <Animated.View
        style={[
          styles.photoFloat,
          palette.shadowCard,
          { backgroundColor: palette.photoSurface },
          photoMotion,
        ]}
      >
        <ProductPhoto
          product={product ?? { imageUrl: '', category: 'technology' }}
          style={StyleSheet.absoluteFill}
          radius={20}
        />
      </Animated.View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacingTokens.md - 4,
    gap: spacingTokens.sm,
  },
  copy: {
    flex: 1,
    gap: 6,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: glassTokens.radii.pill,
  },
  tagText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: typographyTokens.scale.caption,
  },
  title: {
    fontFamily: typographyTokens.displayFont,
    fontSize: typographyTokens.scale.h2,
    lineHeight: typographyTokens.lineHeight.h2,
  },
  subtitle: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: typographyTokens.scale.caption,
    lineHeight: typographyTokens.lineHeight.caption,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  price: {
    fontFamily: typographyTokens.displayFont,
    fontSize: typographyTokens.scale.body,
  },
  ctaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: glassTokens.radii.pill,
  },
  ctaText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: typographyTokens.scale.caption,
  },
  photoFloat: {
    width: 104,
    height: 104,
    borderRadius: 20,
    overflow: 'hidden',
  },
});
