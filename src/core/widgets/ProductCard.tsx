import React from 'react';
import { type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { ArrowUpRight } from 'lucide-react-native';
import type { Product } from '../../features/products/domain/entities/Product';
import { FavoriteButton } from '../../features/products/presentation/components/FavoriteButton';
import { ProductPhoto } from '../../features/products/presentation/components/ProductPhoto';
import { getCategoryMeta } from '../../features/products/presentation/constants/categories';
import { glassTokens, typographyTokens, useNuvaTheme } from '../theme';
import { GlassCard } from './GlassCard';

export interface ProductCardProps {
  product: Product;
  onPress: () => void;
  compact?: boolean;
  showFavorite?: boolean;
  slotIndex?: number;
  style?: StyleProp<ViewStyle>;
}

export function ProductCard({
  product,
  onPress,
  compact = false,
  showFavorite = true,
  slotIndex,
  style,
}: ProductCardProps) {
  const { palette } = useNuvaTheme();
  const meta = getCategoryMeta(product.category);

  return (
    <View style={[styles.wrapper, style]}>
      <GlassCard
        blur={false}
        onPress={onPress}
        accessibilityLabel={`${product.name}, $${product.price.toFixed(2)}`}
        contentStyle={styles.card}
      >
        <View
          style={[
            styles.imageFrame,
            compact && styles.imageFrameCompact,
            { backgroundColor: palette.photoSurface },
          ]}
        >
          <ProductPhoto
            product={product}
            slotIndex={slotIndex}
            style={StyleSheet.absoluteFill}
            radius={20}
          />
          <View
            style={[
              styles.catPill,
              { backgroundColor: palette.glassFillStrong, borderColor: palette.outerRim },
            ]}
          >
            <Text style={[styles.catText, { color: palette.ink }]}>{meta.label}</Text>
          </View>
        </View>

        <View style={styles.meta}>
          <Text numberOfLines={1} style={[styles.name, { color: palette.ink }]}>
            {product.name}
          </Text>
          <View style={styles.sellerRow}>
            <View style={[styles.sellerDot, { backgroundColor: palette.accentSoft }]}>
              <Text style={[styles.sellerDotText, { color: palette.accentText }]}>
                {product.sellerName.slice(0, 1).toUpperCase()}
              </Text>
            </View>
            <Text numberOfLines={1} style={[styles.seller, { color: palette.secondary }]}>
              {product.sellerName}
            </Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: palette.accentText }]}>
              ${product.price.toFixed(2)}
            </Text>
            <View style={[styles.arrowChip, { backgroundColor: palette.accentSoft }]}>
              <ArrowUpRight
                size={14}
                strokeWidth={glassTokens.iconStroke}
                color={palette.accentText}
              />
            </View>
          </View>
        </View>
      </GlassCard>

      {showFavorite ? (
        <View style={styles.favoriteSlot}>
          <FavoriteButton productId={product.id} size={36} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  card: {
    padding: 10,
    gap: 10,
  },
  imageFrame: {
    height: 158,
    borderRadius: 20,
    overflow: 'hidden',
  },
  imageFrameCompact: {
    height: 138,
  },
  catPill: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
  },
  catText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 10.5,
  },
  meta: {
    paddingHorizontal: 4,
    gap: 4,
  },
  name: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 14.5,
    lineHeight: 20,
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sellerDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerDotText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 10,
  },
  seller: {
    flex: 1,
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 12,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  price: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 16.5,
  },
  arrowChip: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteSlot: {
    position: 'absolute',
    top: 12,
    right: 12,
    minWidth: glassTokens.touchMin,
    minHeight: glassTokens.touchMin,
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
  },
});
