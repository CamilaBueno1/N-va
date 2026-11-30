import React, { useMemo, useState } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { Headphones, House, Shirt, Sparkles } from 'lucide-react-native';
import type { Product } from '../../domain/entities/Product';
import { glassTokens, useNuvaTheme } from '../../../../core/theme';

const localFallbackLibrary = {
  headphones: require('../../../../../assets/products/headphones.jpg'),
  earbuds: require('../../../../../assets/products/earbuds.jpg'),
  editorialHeadphones: require('../../../../../assets/products/editorial-headphones.png'),
  fashion: require('../../../../../assets/products/fashion.jpg'),
  sneakers: require('../../../../../assets/products/sneakers.jpg'),
  watch: require('../../../../../assets/products/watch.jpg'),
  home: require('../../../../../assets/products/home.jpg'),
};

const uniqueRealGallery: readonly string[] = [
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
];

const realPhotoPools: Record<Product['category'], readonly string[]> = {
  technology: [uniqueRealGallery[0]!, uniqueRealGallery[5]!, uniqueRealGallery[10]!, uniqueRealGallery[15]!],
  fashion: [uniqueRealGallery[1]!, uniqueRealGallery[6]!, uniqueRealGallery[11]!, uniqueRealGallery[16]!],
  footwear: [uniqueRealGallery[2]!, uniqueRealGallery[7]!, uniqueRealGallery[12]!],
  accessories: [uniqueRealGallery[3]!, uniqueRealGallery[8]!, uniqueRealGallery[13]!],
  home: [uniqueRealGallery[4]!, uniqueRealGallery[9]!, uniqueRealGallery[14]!],
  sports: [uniqueRealGallery[17]!, uniqueRealGallery[2]!, uniqueRealGallery[7]!],
};

const localByCategory: Record<Product['category'], number> = {
  technology: localFallbackLibrary.headphones,
  fashion: localFallbackLibrary.fashion,
  footwear: localFallbackLibrary.sneakers,
  accessories: localFallbackLibrary.watch,
  home: localFallbackLibrary.home,
  sports: localFallbackLibrary.earbuds,
};

function hashSeed(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function ProductPhoto({
  product,
  slotIndex,
  style,
  radius = 20,
}: {
  product: Pick<Product, 'imageUrl' | 'category'> & { id?: string; name?: string };
  slotIndex?: number;
  style?: StyleProp<ViewStyle>;
  radius?: number;
}) {
  const { palette } = useNuvaTheme();
  const [failedPrimary, setFailedPrimary] = useState<string | null>(null);
  const [failedFallback, setFailedFallback] = useState<string | null>(null);

  const primarySource = useMemo(() => {
    if (product.imageUrl && /^https?:\/\//i.test(product.imageUrl)) {
      return { uri: product.imageUrl };
    }
    if (typeof slotIndex === 'number') {
      const uri = uniqueRealGallery[slotIndex % uniqueRealGallery.length] ?? uniqueRealGallery[0]!;
      return { uri };
    }
    const pool = realPhotoPools[product.category] ?? realPhotoPools.technology;
    const seed = product.id || product.name || product.category;
    const uri = pool[hashSeed(seed) % pool.length] ?? pool[0] ?? '';
    return { uri };
  }, [product.category, product.id, product.imageUrl, product.name, slotIndex]);

  const localFallback = localByCategory[product.category] ?? localFallbackLibrary.headphones;
  const primaryKey = primarySource.uri;
  const useLocal = failedPrimary === primaryKey;
  const showIcon = useLocal && failedFallback === primaryKey;

  const Icon =
    product.category === 'home'
      ? House
      : product.category === 'fashion'
        ? Shirt
        : product.category === 'accessories'
          ? Sparkles
          : Headphones;

  return (
    <View
      style={[
        styles.frame,
        { borderRadius: radius, backgroundColor: palette.photoSurface },
        style,
      ]}
    >
      {!showIcon ? (
        <Image
          source={useLocal ? localFallback : primarySource}
          contentFit="cover"
          transition={220}
          onError={() => {
            if (!useLocal) setFailedPrimary(primaryKey);
            else setFailedFallback(primaryKey);
          }}
          style={StyleSheet.absoluteFill}
          accessibilityLabel="Fotografía del producto"
        />
      ) : (
        <View style={[styles.fallback, { backgroundColor: palette.accentSoft }]}>
          <Icon size={30} strokeWidth={glassTokens.iconStroke} color={palette.accentText} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
