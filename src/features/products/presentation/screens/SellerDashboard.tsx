import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useIsFocused } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowRight,
  DollarSign,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  Sparkles,
  TrendingUp,
} from 'lucide-react-native';
import Animated, {
  cancelAnimation,
  FadeInDown,
  FadeInRight,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import type { Conversation } from '../../../chat/domain/entities/Conversation';
import type { Product } from '../../domain/entities/Product';
import { container } from '../../../../di/container';
import { redirectAfterLogout } from '../../../../core/router';
import { LogoutFarewellOverlay } from '../../../auth/presentation/components/LogoutFarewellOverlay';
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
  EmptyState,
  GlassCard,
  GlassIconButton,
  InitialsAvatar,
  LiveBadge,
  PrimaryButton,
  ShimmerLoader,
} from '../../../../core/widgets';
import { ProductPhoto } from '../components/ProductPhoto';
import { getCategoryMeta } from '../constants/categories';

const crystalBagHero = require('../../../../../assets/brand/nuva-champagne-crystal.png');

export default function SellerDashboard({ statistics = false }: { statistics?: boolean }) {
  const { palette } = useNuvaTheme();
  const user = useSessionStore((state) => state.user);
  const clearSession = useSessionStore((state) => state.clear);
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const [sellerProducts, setSellerProducts] = useState<Product[] | null>(null);
  const [conversations, setConversations] = useState<Conversation[] | null>(null);
  const [error, setError] = useState('');
  const [closing, setClosing] = useState(false);

  const bagFloat = useSharedValue(0);

  useEffect(() => {
    if (!focused || reduceMotion) {
      cancelAnimation(bagFloat);
      return;
    }
    bagFloat.set(
      withRepeat(
        withTiming(1, { duration: motionTokens.floatLoopMs, easing: motionTokens.easeInOutSine }),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(bagFloat);
  }, [bagFloat, focused, reduceMotion]);

  const bagMotion = useAnimatedStyle(() => ({
    transform: [{ translateY: -5 * bagFloat.get() }, { scale: 1.03 + 0.02 * bagFloat.get() }],
  }));

  useEffect(() => {
    if (!user || !focused) return;
    let active = true;
    Promise.allSettled([
      container.products.getSeller.execute(user.id),
      container.conversations.getAll.execute(user.id),
    ]).then(([products, threads]) => {
      if (!active) return;
      setSellerProducts(products.status === 'fulfilled' ? products.value : null);
      setConversations(threads.status === 'fulfilled' ? threads.value : null);
      setError(
        products.status === 'rejected' || threads.status === 'rejected'
          ? 'No fue posible cargar todo el resumen.'
          : '',
      );
    });
    return () => {
      active = false;
    };
  }, [focused, user]);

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

  const today = new Date().toDateString();
  const todayCount =
    conversations?.filter(({ createdAt }) => new Date(createdAt).toDateString() === today).length ??
    0;

  if (statistics) {
    const productList = sellerProducts ?? [];
    const threadList = conversations ?? [];
    const isLoadingStats = (sellerProducts === null || conversations === null) && !error;

    const totalCatalogValue = productList.reduce((acc, item) => acc + item.price, 0);
    const avgPrice = productList.length > 0 ? totalCatalogValue / productList.length : 0;

    // Actividad real de los últimos 7 días
    const dayLabels = ['D', 'L', 'M', 'X', 'J', 'V', 'S'] as const;
    const last7Days = Array.from({ length: 7 }, (_, offset) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - offset));
      const key = date.toDateString();
      const count = threadList.filter((t) => new Date(t.createdAt).toDateString() === key).length;
      return {
        key,
        label: dayLabels[date.getDay()] ?? 'D',
        count,
        isToday: offset === 6,
      };
    });
    const maxDayCount = Math.max(1, ...last7Days.map((d) => d.count));

    // Distribución por categoría
    const categoryCounts = new Map<Product['category'], number>();
    productList.forEach((p) => {
      categoryCounts.set(p.category, (categoryCounts.get(p.category) ?? 0) + 1);
    });
    const categoryBreakdown = [...categoryCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([catKey, count]) => ({
        meta: getCategoryMeta(catKey),
        count,
        pct: productList.length > 0 ? Math.round((count / productList.length) * 100) : 0,
      }));

    // Top productos más consultados
    const threadByProduct = new Map<string, number>();
    threadList.forEach((t) => {
      threadByProduct.set(t.productId, (threadByProduct.get(t.productId) ?? 0) + 1);
    });
    const topProducts = [...productList]
      .map((item) => ({ product: item, inquiries: threadByProduct.get(item.id) ?? 0 }))
      .sort((a, b) => b.inquiries - a.inquiries || b.product.price - a.product.price)
      .slice(0, 3);

    const kpis = [
      {
        label: 'Publicaciones',
        value: sellerProducts ? String(sellerProducts.length) : undefined,
        Icon: Package,
      },
      {
        label: 'Consultas totales',
        value: conversations ? String(conversations.length) : undefined,
        Icon: MessageCircle,
      },
      {
        label: 'Consultas hoy',
        value: conversations ? String(todayCount) : undefined,
        Icon: TrendingUp,
      },
      {
        label: 'Precio promedio',
        value: sellerProducts ? `$${avgPrice.toFixed(0)}` : undefined,
        Icon: DollarSign,
      },
    ];

    return (
      <AppBackground boutique>
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {/* Cabecera cristalina con valor total de la vitrina */}
            <Animated.View
              entering={FadeInDown.duration(motionTokens.normalMs).reduceMotion(ReduceMotion.System)}
            >
              <GlassCard blur tint="seller" variant="container" contentStyle={styles.statsHero}>
                <View style={styles.statsHeroTop}>
                  <LiveBadge label="Rendimiento en vivo" />
                  <View style={[styles.statsTag, { backgroundColor: palette.accentSoft }]}>
                    <Sparkles size={12} strokeWidth={glassTokens.iconStroke} color={palette.accentText} />
                    <Text style={[styles.statsTagText, { color: palette.accentText }]}>
                      Vitrina activa
                    </Text>
                  </View>
                </View>

                <Text accessibilityRole="header" style={[styles.title, { color: palette.ink }]}>
                  Estadísticas.
                </Text>
                <Text style={[styles.subtitle, { color: palette.secondary }]}>
                  Resumen de tu catálogo y consultas de clientes.
                </Text>

                <View
                  style={[
                    styles.catalogValueBox,
                    {
                      backgroundColor: palette.glassFillStrong,
                      borderColor: palette.outerRim,
                    },
                  ]}
                >
                  <View style={styles.catalogValueCopy}>
                    <Text style={[styles.catalogValueLabel, { color: palette.secondary }]}>
                      Valor total en vitrina
                    </Text>
                    {isLoadingStats ? (
                      <ShimmerLoader width={110} height={30} borderRadius={8} />
                    ) : (
                      <Text style={[styles.catalogValueNum, { color: palette.ink }]}>
                        ${totalCatalogValue.toFixed(2)}
                      </Text>
                    )}
                  </View>
                  <View style={[styles.avgPill, { backgroundColor: palette.accentSoft }]}>
                    <Text style={[styles.avgPillText, { color: palette.accentText }]}>
                      {productList.length} piezas
                    </Text>
                  </View>
                </View>
              </GlassCard>
            </Animated.View>

            {error ? (
              <Text accessibilityLiveRegion="polite" style={[styles.errorText, { color: palette.errorText }]}>
                {error}
              </Text>
            ) : null}

            {/* Grilla KPI 2x2 */}
            <View style={styles.kpiGrid}>
              {kpis.map(({ label, value, Icon }, index) => (
                <Animated.View
                  key={label}
                  entering={FadeInDown.delay((index + 1) * motionTokens.staggerMs)
                    .duration(motionTokens.normalMs)
                    .easing(motionTokens.easeOutCubic)
                    .reduceMotion(ReduceMotion.System)}
                  style={styles.kpiCell}
                >
                  <GlassCard blur={false} tint="seller" contentStyle={styles.kpiCard}>
                    <View style={[styles.kpiIcon, { backgroundColor: palette.accentSoft }]}>
                      <Icon size={18} strokeWidth={glassTokens.iconStroke} color={palette.accentText} />
                    </View>
                    {value === undefined && !error ? (
                      <ShimmerLoader width={54} height={28} borderRadius={8} />
                    ) : (
                      <Text style={[styles.kpiValue, { color: palette.ink }]}>{value ?? '—'}</Text>
                    )}
                    <Text numberOfLines={1} style={[styles.kpiLabel, { color: palette.secondary }]}>
                      {label}
                    </Text>
                  </GlassCard>
                </Animated.View>
              ))}
            </View>

            {/* Gráfica de actividad últimos 7 días */}
            <Animated.View
              entering={FadeInDown.delay(motionTokens.staggerMs * 4)
                .duration(motionTokens.normalMs)
                .reduceMotion(ReduceMotion.System)}
            >
              <GlassCard blur={false} tint="seller" contentStyle={styles.chartCard}>
                <View style={styles.chartHead}>
                  <View>
                    <Text style={[styles.chartTitle, { color: palette.ink }]}>
                      Consultas últimos 7 días
                    </Text>
                    <Text style={[styles.chartSub, { color: palette.secondary }]}>
                      Actividad diaria de mensajes recibidos
                    </Text>
                  </View>
                  <View style={[styles.avgPill, { backgroundColor: palette.accentSoft }]}>
                    <Text style={[styles.avgPillText, { color: palette.accentText }]}>
                      {todayCount} hoy
                    </Text>
                  </View>
                </View>

                <View style={styles.barsRow}>
                  {last7Days.map((day) => {
                    const ratio = day.count > 0 ? Math.max(0.22, day.count / maxDayCount) : 0.10;
                    return (
                      <View key={day.key} style={styles.barCol}>
                        <Text style={[styles.barCount, { color: palette.secondary }]}>
                          {day.count > 0 ? day.count : ''}
                        </Text>
                        <View
                          style={[
                            styles.barTrack,
                            { backgroundColor: palette.divider },
                          ]}
                        >
                          <View
                            style={[
                              styles.barFill,
                              { height: `${Math.round(ratio * 100)}%` },
                            ]}
                          >
                            <LinearGradient
                              colors={
                                day.isToday || day.count > 0
                                  ? palette.accentGradient
                                  : [palette.divider, palette.divider]
                              }
                              start={{ x: 0.5, y: 0 }}
                              end={{ x: 0.5, y: 1 }}
                              style={StyleSheet.absoluteFill}
                            />
                          </View>
                        </View>
                        <Text
                          style={[
                            styles.barLabel,
                            {
                              color: day.isToday ? palette.accentText : palette.secondary,
                              fontFamily: day.isToday
                                ? typographyTokens.bodySemiBold
                                : typographyTokens.bodyMedium,
                            },
                          ]}
                        >
                          {day.label}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </GlassCard>
            </Animated.View>

            {/* Distribución por categoría */}
            {categoryBreakdown.length > 0 ? (
              <Animated.View
                entering={FadeInDown.delay(motionTokens.staggerMs * 5)
                  .duration(motionTokens.normalMs)
                  .reduceMotion(ReduceMotion.System)}
              >
                <GlassCard blur={false} tint="seller" contentStyle={styles.chartCard}>
                  <Text style={[styles.chartTitle, { color: palette.ink }]}>
                    Catálogo por categoría
                  </Text>
                  <View style={styles.catList}>
                    {categoryBreakdown.map(({ meta, count, pct }) => (
                      <View key={meta.key} style={styles.catRow}>
                        <View style={styles.catRowHead}>
                          <Text style={[styles.catName, { color: palette.ink }]}>{meta.label}</Text>
                          <Text style={[styles.catCount, { color: palette.secondary }]}>
                            {count} · {pct}%
                          </Text>
                        </View>
                        <View style={[styles.catTrack, { backgroundColor: palette.divider }]}>
                          <View style={[styles.catFill, { width: `${Math.max(8, pct)}%` }]}>
                            <LinearGradient
                              colors={palette.accentGradient}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 0 }}
                              style={StyleSheet.absoluteFill}
                            />
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                </GlassCard>
              </Animated.View>
            ) : null}

            {/* Top productos destacados / más consultados */}
            {topProducts.length > 0 ? (
              <Animated.View
                entering={FadeInDown.delay(motionTokens.staggerMs * 6)
                  .duration(motionTokens.normalMs)
                  .reduceMotion(ReduceMotion.System)}
                style={styles.section}
              >
                <Text style={[styles.sectionTitle, { color: palette.ink }]}>
                  Piezas más consultadas
                </Text>
                <View style={styles.threadList}>
                  {topProducts.map(({ product, inquiries }, index) => (
                    <GlassCard
                      key={product.id}
                      blur={false}
                      tint="seller"
                      onPress={() =>
                        router.push({ pathname: '/seller/create', params: { edit: product.id } })
                      }
                      contentStyle={styles.topRow}
                    >
                      <ProductPhoto
                        product={product}
                        slotIndex={index}
                        style={styles.thumb}
                        radius={14}
                      />
                      <View style={styles.threadCopy}>
                        <Text numberOfLines={1} style={[styles.threadName, { color: palette.ink }]}>
                          {product.name}
                        </Text>
                        <Text style={[styles.threadProduct, { color: palette.secondary }]}>
                          ${product.price.toFixed(2)}
                        </Text>
                      </View>
                      <View style={[styles.avgPill, { backgroundColor: palette.accentSoft }]}>
                        <Text style={[styles.avgPillText, { color: palette.accentText }]}>
                          {inquiries} {inquiries === 1 ? 'chat' : 'chats'}
                        </Text>
                      </View>
                    </GlassCard>
                  ))}
                </View>
              </Animated.View>
            ) : null}
          </ScrollView>
        </SafeAreaView>
      </AppBackground>
    );
  }

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Vendedor';
  const productById = new Map((sellerProducts ?? []).map((p) => [p.id, p]));

  return (
    <AppBackground boutique>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Cabecera Vendedor con bolso cristalino + Cerrar sesión directo arriba */}
          <Animated.View
            entering={FadeInDown.duration(motionTokens.normalMs)
              .easing(motionTokens.easeOutCubic)
              .reduceMotion(ReduceMotion.System)}
          >
            <GlassCard blur tint="seller" variant="container" contentStyle={styles.headerCard}>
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
                    ? ['rgba(14,18,27,0.18)', 'rgba(14,18,27,0.70)', 'rgba(14,18,27,0.92)']
                    : ['rgba(255,255,255,0.08)', 'rgba(238,244,250,0.62)', 'rgba(240,245,250,0.92)']
                }
                locations={[0, 0.45, 1]}
                start={{ x: 1, y: 0.5 }}
                end={{ x: 0, y: 0.5 }}
                style={StyleSheet.absoluteFill}
              />

              <View style={styles.headerTopRow}>
                <View
                  style={[
                    styles.livePill,
                    { backgroundColor: palette.glassFillStrong, borderColor: palette.outerRim },
                  ]}
                >
                  <LiveBadge label="Panel Vendedor" />
                </View>

                <View style={styles.headerRight}>
                  <GlassIconButton
                    accessibilityLabel="Abrir mensajes"
                    onPress={() => router.push('/seller/conversations')}
                    icon={
                      <MessageCircle
                        size={19}
                        strokeWidth={glassTokens.iconStroke}
                        color={palette.roleSellerText}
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
                <Text accessibilityRole="header" style={[styles.title, { color: palette.ink }]}>
                  Hola, {firstName}.
                </Text>
                <Text style={[styles.subtitle, { color: palette.secondary }]}>
                  Atiende tus consultas y gestiona tu vitrina.
                </Text>
              </View>
            </GlassCard>
          </Animated.View>

          {/* Tarjeta resumen única (Consultas / Hoy / Productos) */}
          <Animated.View
            entering={FadeInDown.delay(motionTokens.staggerMs)
              .duration(motionTokens.normalMs)
              .easing(motionTokens.easeOutCubic)
              .reduceMotion(ReduceMotion.System)}
          >
            <GlassCard blur={false} contentStyle={styles.summaryCard}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/seller/conversations')}
                style={styles.summaryCol}
              >
                <Text style={[styles.summaryLabel, { color: palette.secondary }]}>Consultas</Text>
                {conversations === null ? (
                  <ShimmerLoader width={42} height={28} borderRadius={8} />
                ) : (
                  <Text style={[styles.summaryNum, { color: palette.ink }]}>
                    {conversations.length}
                  </Text>
                )}
              </Pressable>

              <View style={[styles.summaryDivider, { backgroundColor: palette.divider }]} />

              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/seller/statistics')}
                style={styles.summaryCol}
              >
                <Text style={[styles.summaryLabel, { color: palette.secondary }]}>Hoy</Text>
                {conversations === null ? (
                  <ShimmerLoader width={42} height={28} borderRadius={8} />
                ) : (
                  <Text style={[styles.summaryNum, { color: palette.roleSellerText }]}>
                    {todayCount}
                  </Text>
                )}
              </Pressable>

              <View style={[styles.summaryDivider, { backgroundColor: palette.divider }]} />

              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/seller/products')}
                style={styles.summaryCol}
              >
                <Text style={[styles.summaryLabel, { color: palette.secondary }]}>Productos</Text>
                {sellerProducts === null ? (
                  <ShimmerLoader width={42} height={28} borderRadius={8} />
                ) : (
                  <Text style={[styles.summaryNum, { color: palette.ink }]}>
                    {sellerProducts.length}
                  </Text>
                )}
              </Pressable>
            </GlassCard>
          </Animated.View>

          {/* CTA Publicar producto */}
          <Animated.View
            entering={FadeInDown.delay(motionTokens.staggerMs * 2)
              .duration(motionTokens.normalMs)
              .easing(motionTokens.easeOutCubic)
              .reduceMotion(ReduceMotion.System)}
          >
            <PrimaryButton
              variant="seller"
              label="Publicar nuevo producto"
              leading={<Plus size={19} strokeWidth={glassTokens.iconStroke} color={palette.inkOnAccent} />}
              onPress={() => router.push('/seller/create')}
            />
          </Animated.View>

          {error ? (
            <Text accessibilityLiveRegion="polite" style={[styles.errorText, { color: palette.errorText }]}>
              {error}
            </Text>
          ) : null}

          {/* Publicaciones rápidas */}
          {sellerProducts && sellerProducts.length > 0 ? (
            <Animated.View
              entering={FadeInDown.delay(motionTokens.staggerMs * 3)
                .duration(motionTokens.normalMs)
                .reduceMotion(ReduceMotion.System)}
              style={styles.section}
            >
              <View style={styles.sectionHead}>
                <Text style={[styles.sectionTitle, { color: palette.ink }]}>Tus publicaciones</Text>
                <Pressable onPress={() => router.push('/seller/products')} style={styles.seeAll}>
                  <Text style={[styles.seeAllText, { color: palette.roleSellerText }]}>Gestionar</Text>
                  <ArrowRight size={14} strokeWidth={glassTokens.iconStroke} color={palette.roleSellerText} />
                </Pressable>
              </View>

              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={sellerProducts.slice(0, 6)}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.miniList}
                renderItem={({ item, index }) => (
                  <Animated.View
                    entering={FadeInRight.delay(Math.min(index, 5) * motionTokens.staggerMs)
                      .duration(motionTokens.normalMs)
                      .reduceMotion(ReduceMotion.System)}
                  >
                    <GlassCard
                      blur={false}
                      onPress={() =>
                        router.push({ pathname: '/seller/create', params: { edit: item.id } })
                      }
                      style={styles.miniCardWrap}
                      contentStyle={styles.miniCard}
                    >
                      <ProductPhoto product={item} style={styles.miniPhoto} radius={16} />
                      <Text numberOfLines={1} style={[styles.miniName, { color: palette.ink }]}>
                        {item.name}
                      </Text>
                      <Text style={[styles.miniPrice, { color: palette.roleSellerText }]}>
                        ${item.price.toFixed(2)}
                      </Text>
                    </GlassCard>
                  </Animated.View>
                )}
              />
            </Animated.View>
          ) : null}

          {/* Lista de conversaciones en vidrio */}
          <Animated.View
            entering={FadeInDown.delay(motionTokens.staggerMs * 4)
              .duration(motionTokens.normalMs)
              .reduceMotion(ReduceMotion.System)}
            style={styles.section}
          >
            <View style={styles.sectionHead}>
              <Text style={[styles.sectionTitle, { color: palette.ink }]}>Mensajes recientes</Text>
              {conversations && conversations.length > 0 ? (
                <Pressable onPress={() => router.push('/seller/conversations')} style={styles.seeAll}>
                  <Text style={[styles.seeAllText, { color: palette.roleSellerText }]}>Ver todos</Text>
                  <ArrowRight size={14} strokeWidth={glassTokens.iconStroke} color={palette.roleSellerText} />
                </Pressable>
              ) : null}
            </View>

            {conversations === null ? (
              <View style={styles.skeletonList}>
                <ShimmerLoader height={76} borderRadius={glassTokens.radii.card} />
                <ShimmerLoader height={76} borderRadius={glassTokens.radii.card} />
              </View>
            ) : conversations.length > 0 ? (
              <View style={styles.threadList}>
                {conversations.slice(0, 5).map((item, index) => {
                  const matchedProduct = productById.get(item.productId);
                  return (
                    <Animated.View
                      key={item.id}
                      entering={FadeInDown.delay(index * motionTokens.staggerMs)
                        .duration(motionTokens.normalMs)
                        .reduceMotion(ReduceMotion.System)}
                    >
                      <GlassCard
                        blur={false}
                        onPress={() =>
                          router.push({
                            pathname: '/chat/[roomId]',
                            params: {
                              roomId: item.id,
                              product: item.productName,
                              productId: item.productId,
                              contact: item.interlocutorName,
                            },
                          })
                        }
                        accessibilityLabel={`Abrir conversación con ${item.interlocutorName}`}
                        contentStyle={styles.threadRow}
                      >
                        {matchedProduct ? (
                          <ProductPhoto product={matchedProduct} style={styles.thumb} radius={14} />
                        ) : (
                          <InitialsAvatar name={item.interlocutorName} role="client" size={48} />
                        )}

                        <View style={styles.threadCopy}>
                          <Text numberOfLines={1} style={[styles.threadName, { color: palette.ink }]}>
                            {item.interlocutorName}
                          </Text>
                          <Text
                            numberOfLines={1}
                            style={[styles.threadProduct, { color: palette.secondary }]}
                          >
                            {item.productName}
                          </Text>
                        </View>

                        <View style={styles.threadMeta}>
                          <Text style={[styles.threadTime, { color: palette.secondary }]}>
                            {new Date(item.createdAt).toLocaleDateString('es-EC', {
                              day: 'numeric',
                              month: 'short',
                            })}
                          </Text>
                          <Animated.View
                            entering={ZoomIn.duration(motionTokens.fastMs).reduceMotion(ReduceMotion.System)}
                            style={[styles.popBadge, { backgroundColor: palette.roleSeller }]}
                          >
                            <ArrowRight size={13} strokeWidth={2} color="#FFFFFF" />
                          </Animated.View>
                        </View>
                      </GlassCard>
                    </Animated.View>
                  );
                })}
              </View>
            ) : (
              <EmptyState
                Icon={MessageCircle}
                title="Aún no tienes mensajes"
                subtitle="Cuando un cliente pregunte por tus productos, sus conversaciones aparecerán aquí."
              />
            )}
          </Animated.View>
        </ScrollView>

        <LogoutFarewellOverlay visible={closing} userName={user?.name} role="seller" />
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
  headerCopy: {
    gap: 4,
    maxWidth: '74%',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 13.5,
    lineHeight: 19,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  summaryDivider: {
    width: 1,
    height: 36,
  },
  summaryLabel: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 12,
  },
  summaryNum: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 24,
  },
  metricCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    gap: 14,
  },
  metricIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricCopy: {
    flex: 1,
    gap: 4,
  },
  metricLabel: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 13,
  },
  metricValue: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 28,
  },
  errorText: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 13,
    textAlign: 'center',
  },
  section: {
    gap: 10,
    marginTop: 4,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 24,
    lineHeight: 28,
  },
  seeAll: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
  },
  seeAllText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 13,
  },
  miniList: {
    gap: 12,
    paddingBottom: 4,
  },
  miniCardWrap: {
    width: 144,
  },
  miniCard: {
    padding: 10,
    gap: 6,
  },
  miniPhoto: {
    height: 94,
    width: '100%',
  },
  miniName: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 13,
  },
  miniPrice: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 14,
  },
  skeletonList: {
    gap: 10,
  },
  threadList: {
    gap: 10,
  },
  threadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  thumb: {
    width: 48,
    height: 48,
  },
  threadCopy: {
    flex: 1,
    gap: 2,
  },
  threadName: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 15,
  },
  threadProduct: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 13,
  },
  threadMeta: {
    alignItems: 'flex-end',
    gap: 6,
  },
  threadTime: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 11.5,
  },
  popBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsHero: {
    padding: 20,
    gap: 8,
  },
  statsHeroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  statsTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: glassTokens.radii.pill,
  },
  statsTagText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 11.5,
  },
  catalogValueBox: {
    marginTop: 8,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catalogValueCopy: {
    gap: 2,
  },
  catalogValueLabel: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 12,
  },
  catalogValueNum: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 26,
  },
  avgPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: glassTokens.radii.pill,
  },
  avgPillText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 12,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  kpiCell: {
    width: '50%',
    padding: 6,
  },
  kpiCard: {
    padding: 16,
    gap: 8,
  },
  kpiIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValue: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 26,
  },
  kpiLabel: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 12.5,
  },
  chartCard: {
    padding: 18,
    gap: 14,
  },
  chartHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  chartTitle: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 16,
  },
  chartSub: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 12.5,
    marginTop: 2,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 128,
    paddingTop: 8,
    gap: 8,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    height: '100%',
    justifyContent: 'flex-end',
  },
  barCount: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 11,
    height: 15,
  },
  barTrack: {
    width: 18,
    flex: 1,
    borderRadius: 9,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 9,
    overflow: 'hidden',
  },
  barLabel: {
    fontSize: 12,
  },
  catList: {
    gap: 12,
  },
  catRow: {
    gap: 6,
  },
  catRowHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catName: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 13.5,
  },
  catCount: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 12,
  },
  catTrack: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
  },
  catFill: {
    height: '100%',
    borderRadius: 4,
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
});
