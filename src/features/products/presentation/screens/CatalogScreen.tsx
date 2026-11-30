import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Heart, Search, ShoppingBag, X } from 'lucide-react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { container } from '../../../../di/container';
import type { Product } from '../../domain/entities/Product';
import { useSessionStore } from '../../../auth/presentation/store/sessionStore';
import {
  glassTokens,
  motionTokens,
  spacingTokens,
  typographyTokens,
  useNuvaTheme,
} from '../../../../core/theme';
import {
  AppBackground,
  CategoryChip,
  EmptyState,
  GlassCard,
  ProductCard,
  ProductShimmerCard,
} from '../../../../core/widgets';
import { noFavorites, useFavorites } from '../components/favoritesStore';
import { PRODUCT_CATEGORIES } from '../constants/categories';

export default function CatalogScreen({ favoritesOnly = false }: { favoritesOnly?: boolean }) {
  const { palette } = useNuvaTheme();
  const accountId = useSessionStore((state) => state.user?.id);
  const saved = useFavorites((state) => (accountId && state.byAccount[accountId]) || noFavorites);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (search = '', filter = '') => {
    setLoading(true);
    try {
      setProducts(await container.products.getAll.execute(search || undefined, filter || undefined));
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No fue posible cargar el catálogo.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load(query, category);
    }, 240);
    return () => clearTimeout(timer);
  }, [category, load, query]);

  const normalizeTitle = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase();

  const uniqueProducts = products.filter((item, index, list) => {
    const key = normalizeTitle(item.name);
    return list.findIndex((other) => normalizeTitle(other.name) === key) === index;
  });

  const visibleProducts = favoritesOnly
    ? uniqueProducts.filter(({ id }) => saved.includes(id))
    : uniqueProducts;

  return (
    <AppBackground boutique>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
        <Animated.View
          entering={FadeInDown.duration(motionTokens.normalMs)
            .easing(motionTokens.easeOutCubic)
            .reduceMotion(ReduceMotion.System)}
          style={styles.header}
        >
          <View>
            <Text accessibilityRole="header" style={[styles.title, { color: palette.ink }]}>
              {favoritesOnly ? 'Favoritos.' : 'Explora NÜVA.'}
            </Text>
            <Text style={[styles.subtitle, { color: palette.secondary }]}>
              {favoritesOnly
                ? 'Tus piezas guardadas para consultar.'
                : 'Descubre productos y habla con cada vendedor.'}
            </Text>
          </View>

          {!loading ? (
            <GlassCard blur={false} radius={glassTokens.radii.pill} contentStyle={styles.countPill}>
              <Text style={[styles.countText, { color: palette.ink }]}>{visibleProducts.length}</Text>
            </GlassCard>
          ) : null}
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(motionTokens.staggerMs)
            .duration(motionTokens.normalMs)
            .easing(motionTokens.easeOutCubic)
            .reduceMotion(ReduceMotion.System)}
          style={styles.searchWrap}
        >
          <GlassCard blur={false} radius={glassTokens.radii.pill} contentStyle={styles.searchInner}>
            <Search size={18} strokeWidth={glassTokens.iconStroke} color={palette.secondary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => {
                void load(query, category);
              }}
              placeholder="Buscar productos…"
              placeholderTextColor={palette.placeholder}
              accessibilityLabel="Buscar productos"
              style={[styles.input, { color: palette.ink }]}
            />
            {query.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Limpiar búsqueda"
                onPress={() => setQuery('')}
                hitSlop={8}
              >
                <X size={16} strokeWidth={glassTokens.iconStroke} color={palette.secondary} />
              </Pressable>
            ) : null}
          </GlassCard>
        </Animated.View>

        <View style={styles.chipsWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            <CategoryChip label="Todos" selected={!category} onPress={() => setCategory('')} />
            {PRODUCT_CATEGORIES.map(({ key, label, Icon }) => (
              <CategoryChip
                key={key}
                label={label}
                Icon={Icon}
                selected={category === key}
                onPress={() => setCategory(category === key ? '' : key)}
              />
            ))}
          </ScrollView>
        </View>

        {error ? (
          <GlassCard blur={false} style={styles.errorMargin} contentStyle={styles.errorCard}>
            <Text style={[styles.errorText, { color: palette.errorText }]}>{error}</Text>
          </GlassCard>
        ) : null}

        {loading ? (
          <View style={styles.skeletonGrid}>
            {[0, 1, 2, 3].map((item) => (
              <View key={item} style={styles.gridItem}>
                <ProductShimmerCard />
              </View>
            ))}
          </View>
        ) : (
          <FlatList
            data={visibleProducts}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <Animated.View
                entering={FadeInDown.delay(Math.min(index, 6) * motionTokens.staggerMs)
                  .duration(motionTokens.normalMs)
                  .easing(motionTokens.easeOutCubic)
                  .reduceMotion(ReduceMotion.System)}
                style={styles.gridItem}
              >
                <ProductCard
                  product={item}
                  slotIndex={index}
                  onPress={() =>
                    router.push({ pathname: '/product/[id]', params: { id: item.id } })
                  }
                />
              </Animated.View>
            )}
            ListEmptyComponent={
              !error ? (
                <View style={styles.emptyWrap}>
                  <EmptyState
                    Icon={favoritesOnly ? Heart : ShoppingBag}
                    title={
                      query || category
                        ? 'Sin coincidencias'
                        : favoritesOnly
                          ? 'Aún no tienes favoritos'
                          : 'Catálogo vacío'
                    }
                    subtitle={
                      query || category
                        ? 'Prueba limpiando los filtros o usando otra palabra.'
                        : favoritesOnly
                          ? 'Toca el corazón en cualquier producto para guardarlo aquí.'
                          : 'Los productos publicados aparecerán aquí.'
                    }
                    actionLabel={query || category ? 'Ver todos los productos' : undefined}
                    onAction={
                      query || category
                        ? () => {
                            setQuery('');
                            setCategory('');
                          }
                        : undefined
                    }
                  />
                </View>
              ) : undefined
            }
          />
        )}
      </SafeAreaView>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: spacingTokens.screenMargin - 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacingTokens.xs,
    paddingHorizontal: 6,
  },
  title: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 13.5,
    marginTop: 2,
  },
  countPill: {
    minWidth: 40,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 13.5,
  },
  searchWrap: {
    paddingHorizontal: 6,
    marginTop: 14,
  },
  searchInner: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  input: {
    flex: 1,
    minHeight: 46,
    fontFamily: typographyTokens.bodyMedium,
    fontSize: typographyTokens.scale.chat,
  },
  chipsWrap: {
    marginTop: 10,
    marginBottom: 4,
  },
  chipsRow: {
    paddingHorizontal: 6,
    gap: 8,
  },
  errorMargin: {
    marginHorizontal: 6,
    marginTop: 8,
  },
  errorCard: {
    padding: 12,
  },
  errorText: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 13,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingTop: 8,
  },
  list: {
    paddingTop: 8,
    paddingBottom: 118,
  },
  gridItem: {
    width: '50%',
    padding: 6,
  },
  emptyWrap: {
    paddingHorizontal: 6,
    paddingTop: 24,
  },
});
