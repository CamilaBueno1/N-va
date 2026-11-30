import React from 'react';
import type { DimensionValue, StyleProp, ViewStyle } from 'react-native';
import { ProductShimmerCard, ShimmerLoader } from '../../../core/widgets/ShimmerLoader';

export function ShimmerBlock({
  width = '100%',
  height = 20,
  borderRadius = 12,
  style,
}: {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  dark?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return <ShimmerLoader width={width} height={height} borderRadius={borderRadius} style={style} />;
}

export function ProductCardSkeleton({
  style,
}: {
  dark?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return <ProductShimmerCard style={style} />;
}
