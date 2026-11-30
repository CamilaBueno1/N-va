import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useIsFocused } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowRight,
  LogOut,
  MessageCircle,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react-native';
import Animated, {
  cancelAnimation,
  FadeIn,
  FadeInDown,
  FadeInRight,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { container } from '../../../../di/container';
import { redirectAfterLogout } from '../../../../core/router';
import { LogoutFarewellOverlay } from '../../../auth/presentation/components/LogoutFarewellOverlay';
import { useSessionStore } from '../../../auth/presentation/store/sessionStore';
import type { Product } from '../../domain/entities/Product';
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
  GlassIconButton,
  LiveBadge,
  ProductCard,
  ProductShimmerCard,
  PromoBanner,
} from '../../../../core/widgets';
import { PRODUCT_CATEGORIES } from '../constants/categories';

const crystalBagHero = require('../../../../../assets/brand/nuva-champagne-crystal.png');

export default function ClientHome() {
  const { palette } = useNuvaTheme();
  const user = useSessionStore((state) => state.user);
  const clearSession = useSessionStore((state) => state.clear);
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();

  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [showCategories, setShowCategories] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [closing, setClosing] = useState(false);
  const requestId = useRef(0);

  const bagFloat = useSharedValue(0);
  const sheenX = useSharedValue(-160);

  useEffect(() => {
    if (!focused || reduceMotion) {
      cancelAnimation(bagFloat);
      cancelAnimation(sheenX);
      return;
    }
    bagFloat.set(
      withRepeat(
        withTiming(1, { duration: 2600, easing: motionTokens.easeInOutSine }),
        -1,
        true,
      ),
    );
    sheenX.set(-160);
    sheenX.set(
      withRepeat(
        withSequence(
          withDelay(2400, withTiming(480, { duration: 1200, easing: motionTokens.easeOutCubic })),
          withTiming(-160, { duration: 0 }),
        ),
        -1,
        false,
      ),
    );
    return () => {
      cancelAnimation(bagFloat);
      cancelAnimation(sheenX);
    };
  }, [bagFloat, focused, reduceMotion, sheenX]);

  const bagMotion = useAnimatedStyle(() => ({
    transform: [
      { translateY: 6 - 18 * bagFloat.get() },
      { scale: 1.04 + 0.045 * bagFloat.get() },
      { rotate: `${-1.4 + 2.8 * bagFloat.get()}deg` },
    ],
  }));

  const sheenMotion = useAnimatedStyle(() => ({
    transform: [{ translateX: sheenX.get() }, { skewX: '-22deg' }],
  }));

  const load = useCallback(async (term: string, filter: string) => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError('');
    try {
      const result = await container.products.getAll.execute(term || undefined, filter || undefined);
      if (currentRequest === requestId.current) setProducts(result);
    } catch (cause) {
      if (currentRequest === requestId.current) {
        setError(cause instanceof Error ? cause.message : 'No fue posible cargar el catálogo.');
      }
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load(search, category);
    }, 240);
    return () => clearTimeout(timer);
  }, [category, load, search]);

  const handleLogout = async () => {
    if (closing) return;
    setClosing(true);
    try {
      const waitMs = reduceMotion ? 220 : 1350;
      await Promise.all([
        container.auth.logout.execute(),
        new Promise<void>((resolve) => setTimeout(resolve, waitMs)),
      ]);
      clearSession();
      redirectAfterLogout();
    } catch {
      setClosing(false);
    }
  };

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

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Cliente';
  const featuredProduct = uniqueProducts[0] ?? null;
  const popularProducts =
    uniqueProducts.length > 1 ? uniqueProducts.slice(1, 5) : uniqueProducts;
  const moreProducts = uniqueProducts.length > 5 ? uniqueProducts.slice(5) : [];

  return (
    <AppBackground boutique>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Cabecera con el bolso cristalino champán + accesos Mensajes y Cerrar sesión arriba */}
          <Animated.View
            entering={FadeInDown.duration(motionTokens.normalMs)
              .easing(motionTokens.easeOutCubic)
              .reduceMotion(ReduceMotion.System)}
          >
            <GlassCard blur tint="client" variant="container" contentStyle={styles.headerCard}>
              <Animated.View pointerEvents="none" style={[styles.headerBgArt, bagMotion]}>
                <Image
                  source={crystalBagHero}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  contentPosition="right"
                />
              </Animated.View>

              <LinearGradient
                pointerEvents="none"
                colors={
                  palette.isDark
                    ? ['rgba(14,18,27,0.14)', 'rgba(14,18,27,0.62)', 'rgba(14,18,27,0.90)']
                    : ['rgba(255,255,255,0.02)', 'rgba(255,244,248,0.44)', 'rgba(255,246,249,0.88)']
                }
                locations={[0, 0.48, 1]}
                start={{ x: 1, y: 0.5 }}
                end={{ x: 0, y: 0.5 }}
                style={StyleSheet.absoluteFill}
              />

              <Animated.View pointerEvents="none" style={[styles.headerSheen, sheenMotion]}>
                <LinearGradient
                  colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.52)', 'rgba(255,255,255,0)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>

              <View style={styles.headerTopRow}>
                <View
                  style={[
                    styles.livePill,
                    { backgroundColor: palette.glassFillStrong, borderColor: palette.outerRim },
                  ]}
                >
                  <LiveBadge label="NÜVA en vivo" />
                </View>

                <View style={styles.headerActions}>
                  <GlassIconButton
                    accessibilityLabel="Abrir mensajes"
                    onPress={() => router.push('/client/conversations')}
                    icon={
                      <MessageCircle
                        size={19}
                        strokeWidth={glassTokens.iconStroke}
                        color={palette.roleClientText}
                      />
                    }
                  />
                  <GlassIconButton
                    accessibilityLabel="Cerrar sesión"
                    disabled={closing}
                    onPress={() => {
                      void handleLogout();
                    }}
                    icon={
                      <LogOut
                        size={19}
                        strokeWidth={glassTokens.iconStroke}
                        color={palette.errorText}
                      />
                    }
                  />
                </View>
              </View>

              <View style={styles.headerCopy}>
                <Text accessibilityRole="header" style={[styles.greeting, { color: palette.ink }]}>
                  Hola, {firstName}.
                </Text>
                <Text style={[styles.subGreeting, { color: palette.secondary }]}>
                  Descubre piezas únicas y conversa directo.
                </Text>
              </View>
            </GlassCard>
          </Animated.View>

          {/* Buscador de vidrio + botón de filtros */}
          <Animated.View
            entering={FadeInDown.delay(motionTokens.staggerMs)
              .duration(motionTokens.normalMs)
              .easing(motionTokens.easeOutCubic)
              .reduceMotion(ReduceMotion.System)}
            style={styles.searchRow}
          >
            <GlassCard
              blur={false}
              radius={glassTokens.radii.pill}
              style={styles.searchFlex}
              contentStyle={styles.searchInner}
            >
              <Search size={18} strokeWidth={glassTokens.iconStroke} color={palette.secondary} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                onSubmitEditing={() => {
                  void load(search, category);
                }}
                placeholder="Buscar productos o vendedores…"
                placeholderTextColor={palette.placeholder}
                returnKeyType="search"
                accessibilityLabel="Buscar productos o vendedores"
                style={[styles.searchInput, { color: palette.ink }]}
              />
              {search.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Limpiar búsqueda"
                  onPress={() => setSearch('')}
                  hitSlop={8}
                >
                  <X size={16} strokeWidth={glassTokens.iconStroke} color={palette.secondary} />
                </Pressable>
              ) : null}
            </GlassCard>

            <GlassIconButton
              active={showCategories}
              accessibilityLabel="Mostrar u ocultar categorías"
              accessibilityState={{ expanded: showCategories }}
              onPress={() => setShowCategories((prev) => !prev)}
              icon={
                <SlidersHorizontal
                  size={19}
                  strokeWidth={glassTokens.iconStroke}
                  color={showCategories ? palette.inkOnAccent : palette.ink}
                />
              }
            />
          </Animated.View>

          {/* Chips de categorías */}
          {showCategories ? (
            <Animated.View
              entering={FadeIn.duration(motionTokens.fastMs).reduceMotion(ReduceMotion.System)}
            >
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}
              >
                <CategoryChip
                  label="Todos"
                  selected={!category}
                  onPress={() => setCategory('')}
                />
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
            </Animated.View>
          ) : null}

          {/* Banner de vidrio con producto destacado */}
          <Animated.View
            entering={FadeInDown.delay(motionTokens.staggerMs * 2)
              .duration(motionTokens.normalMs)
              .easing(motionTokens.easeOutCubic)
              .reduceMotion(ReduceMotion.System)}
          >
            <PromoBanner
              product={featuredProduct}
              onPress={() => {
                if (featuredProduct) {
                  router.push({ pathname: '/product/[id]', params: { id: featuredProduct.id } });
                } else {
                  router.push('/client/catalog');
                }
              }}
            />
          </Animated.View>

          {/* Sección Populares (sin duplicar en Explora más) */}
          <Animated.View
            entering={FadeInDown.delay(motionTokens.staggerMs * 3)
              .duration(motionTokens.normalMs)
              .easing(motionTokens.easeOutCubic)
              .reduceMotion(ReduceMotion.System)}
            style={styles.sectionHead}
          >
            <Text style={[styles.sectionTitle, { color: palette.ink }]}>
              {category
                ? PRODUCT_CATEGORIES.find((item) => item.key === category)?.label ?? 'Populares'
                : 'Populares'}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/client/catalog')}
              style={styles.seeAllBtn}
            >
              <Text style={[styles.seeAllText, { color: palette.accentText }]}>Ver todo</Text>
              <ArrowRight size={14} strokeWidth={glassTokens.iconStroke} color={palette.accentText} />
            </Pressable>
          </Animated.View>

          {loading ? (
            <View style={styles.skeletonRow}>
              <ProductShimmerCard style={styles.carouselSkeleton} />
              <ProductShimmerCard style={styles.carouselSkeleton} />
            </View>
          ) : error ? (
            <GlassCard blur={false} contentStyle={styles.errorCard}>
              <Text style={[styles.errorText, { color: palette.errorText }]}>{error}</Text>
              <Pressable
                onPress={() => {
                  void load(search, category);
                }}
              >
                <Text style={[styles.retryText, { color: palette.accentText }]}>Reintentar</Text>
              </Pressable>
            </GlassCard>
          ) : popularProducts.length > 0 ? (
            <>
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={popularProducts}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.carousel}
                renderItem={({ item, index }) => (
                  <Animated.View
                    entering={FadeInRight.delay(Math.min(index, 4) * motionTokens.staggerMs)
                      .duration(motionTokens.normalMs)
                      .easing(motionTokens.easeOutCubic)
                      .reduceMotion(ReduceMotion.System)}
                  >
                    <ProductCard
                      product={item}
                      slotIndex={index + 1}
                      compact
                      style={styles.carouselCard}
                      onPress={() =>
                        router.push({ pathname: '/product/[id]', params: { id: item.id } })
                      }
                    />
                  </Animated.View>
                )}
              />

              {moreProducts.length > 0 ? (
                <>
                  <View style={styles.sectionHead}>
                    <Text style={[styles.sectionTitle, { color: palette.ink }]}>Explora más</Text>
                  </View>

                  <View style={styles.grid}>
                    {moreProducts.map((item, index) => (
                      <Animated.View
                        key={item.id}
                        entering={FadeInDown.delay(Math.min(index, 6) * motionTokens.staggerMs)
                          .duration(motionTokens.normalMs)
                          .easing(motionTokens.easeOutCubic)
                          .reduceMotion(ReduceMotion.System)}
                        style={styles.gridItem}
                      >
                        <ProductCard
                          product={item}
                          slotIndex={index + 5}
                          onPress={() =>
                            router.push({ pathname: '/product/[id]', params: { id: item.id } })
                          }
                        />
                      </Animated.View>
                    ))}
                  </View>
                </>
              ) : null}
            </>
          ) : (
            <EmptyState
              Icon={ShoppingBag}
              title="Sin coincidencias por ahora"
              subtitle="Prueba limpiando el filtro o explorando todo el catálogo disponible."
              actionLabel="Ver todo el catálogo"
              onAction={() => {
                setCategory('');
                setSearch('');
              }}
            />
          )}
        </ScrollView>

        <LogoutFarewellOverlay visible={closing} userName={user?.name} role="client" />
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
  },
  scroll: {
    paddingHorizontal: spacingTokens.screenMargin,
    paddingTop: spacingTokens.xs,
    paddingBottom: 118,
    gap: spacingTokens.sm,
  },
  headerCard: {
    minHeight: 162,
    padding: 18,
    justifyContent: 'space-between',
    gap: 14,
  },
  headerBgArt: {
    ...StyleSheet.absoluteFill,
  },
  headerSheen: {
    position: 'absolute',
    top: -16,
    bottom: -16,
    width: 96,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  livePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerCopy: {
    gap: 4,
    maxWidth: '72%',
  },
  greeting: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  subGreeting: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 13.5,
    lineHeight: 19,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchFlex: {
    flex: 1,
  },
  searchInner: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    minHeight: 46,
    fontFamily: typographyTokens.bodyMedium,
    fontSize: typographyTokens.scale.chat,
  },
  chipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  sectionTitle: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 24,
    lineHeight: 28,
  },
  seeAllBtn: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
  },
  seeAllText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 13,
  },
  skeletonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  carouselSkeleton: {
    width: 170,
  },
  carousel: {
    gap: 12,
    paddingBottom: 4,
  },
  carouselCard: {
    width: 172,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  gridItem: {
    width: '50%',
    padding: 6,
  },
  errorCard: {
    padding: 16,
    gap: 8,
  },
  errorText: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: typographyTokens.scale.chat,
  },
  retryText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: typographyTokens.scale.chat,
  },
});
