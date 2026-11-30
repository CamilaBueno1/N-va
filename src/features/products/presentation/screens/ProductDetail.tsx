import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, MessageCircle, ShieldCheck, Sparkles, Zap } from 'lucide-react-native';
import Animated, { FadeInUp, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import { container } from '../../../../di/container';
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
  GlassCard,
  GlassIconButton,
  InitialsAvatar,
  LiveBadge,
  PrimaryButton,
  ShimmerLoader,
} from '../../../../core/widgets';
import { FavoriteButton } from '../components/FavoriteButton';
import { ProductPhoto } from '../components/ProductPhoto';
import { getCategoryMeta } from '../constants/categories';

export default function ProductDetail() {
  const { palette } = useNuvaTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useSessionStore((state) => state.user);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openingChat, setOpeningChat] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    container.products.getById
      .execute(id)
      .then((item) => {
        if (active) setProduct(item);
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'No fue posible cargar el producto.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const consult = async () => {
    if (!product || !user || user.role !== 'client') return;
    setOpeningChat(true);
    setError('');
    try {
      const existingList = await container.conversations.getAll.execute(user.id).catch(() => []);
      const existing = existingList.find(
        (conv) => conv.productId === product.id && conv.sellerId === product.sellerId,
      );
      router.push({
        pathname: '/chat/[roomId]',
        params: {
          roomId: existing ? existing.id : 'draft',
          sellerId: product.sellerId,
          product: product.name,
          productId: product.id,
          contact: product.sellerName,
        },
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No fue posible abrir la conversación.');
    } finally {
      setOpeningChat(false);
    }
  };

  const categoryMeta = product ? getCategoryMeta(product.category) : null;
  const CategoryIcon = categoryMeta?.Icon;

  return (
    <AppBackground boutique>
      <SafeAreaView style={styles.safe}>
        <View style={styles.topBar}>
          <GlassIconButton
            blur
            accessibilityLabel="Volver"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/client/catalog'))}
            icon={<ArrowLeft size={20} strokeWidth={glassTokens.iconStroke} color={palette.ink} />}
          />
          {product ? <FavoriteButton productId={product.id} size={46} /> : <View style={styles.spacer} />}
        </View>

        {loading ? (
          <View style={styles.skeletonWrap}>
            <ShimmerLoader height={340} borderRadius={glassTokens.radii.container} />
            <ShimmerLoader width="68%" height={28} borderRadius={10} />
            <ShimmerLoader width="36%" height={24} borderRadius={10} />
            <ShimmerLoader height={110} borderRadius={glassTokens.radii.card} />
          </View>
        ) : error && !product ? (
          <View style={styles.centerState}>
            <Text style={[styles.errorText, { color: palette.errorText }]}>{error}</Text>
          </View>
        ) : product ? (
          <>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
              {/* Vitrina Hero con badges cristalinos */}
              <Animated.View
                entering={ZoomIn.duration(motionTokens.normalMs).reduceMotion(ReduceMotion.System)}
                style={styles.heroWrap}
              >
                <GlassCard blur={false} variant="container" contentStyle={styles.heroFrame}>
                  <ProductPhoto product={product} style={StyleSheet.absoluteFill} radius={28} />

                  <LinearGradient
                    pointerEvents="none"
                    colors={['rgba(0,0,0,0)', 'rgba(20,18,30,0.28)']}
                    start={{ x: 0.5, y: 0.6 }}
                    end={{ x: 0.5, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />

                  {categoryMeta && CategoryIcon ? (
                    <View
                      style={[
                        styles.heroCatBadge,
                        { backgroundColor: palette.glassFillStrong, borderColor: palette.outerRim },
                      ]}
                    >
                      <CategoryIcon
                        size={13}
                        strokeWidth={glassTokens.iconStroke}
                        color={palette.roleClientText}
                      />
                      <Text style={[styles.heroCatText, { color: palette.ink }]}>
                        {categoryMeta.label}
                      </Text>
                    </View>
                  ) : null}

                  <View
                    style={[
                      styles.heroPriceBadge,
                      palette.shadowClient,
                      { backgroundColor: palette.glassFillStrong, borderColor: palette.outerRim },
                    ]}
                  >
                    <Text style={[styles.heroPriceText, { color: palette.roleClientText }]}>
                      ${product.price.toFixed(2)}
                    </Text>
                  </View>
                </GlassCard>
              </Animated.View>

              {/* Panel cristalino superpuesto */}
              <Animated.View
                entering={FadeInUp.springify()
                  .damping(18)
                  .stiffness(210)
                  .reduceMotion(ReduceMotion.System)}
                style={styles.sheetWrap}
              >
                <GlassCard blur variant="container" contentStyle={styles.sheet}>
                  <View style={[styles.sheetHandle, { backgroundColor: palette.divider }]} />

                  <Text accessibilityRole="header" style={[styles.name, { color: palette.ink }]}>
                    {product.name}
                  </Text>

                  <View style={styles.highlightsRow}>
                    <View style={[styles.highlightChip, { backgroundColor: palette.accentSoft }]}>
                      <Zap size={12} strokeWidth={glassTokens.iconStroke} color={palette.accentText} />
                      <Text style={[styles.highlightText, { color: palette.accentText }]}>
                        Trato directo
                      </Text>
                    </View>
                    <View style={[styles.highlightChip, { backgroundColor: palette.accentSoft }]}>
                      <ShieldCheck
                        size={12}
                        strokeWidth={glassTokens.iconStroke}
                        color={palette.accentText}
                      />
                      <Text style={[styles.highlightText, { color: palette.accentText }]}>
                        Pieza verificada
                      </Text>
                    </View>
                    <View style={[styles.highlightChip, { backgroundColor: palette.accentSoft }]}>
                      <Sparkles size={12} strokeWidth={glassTokens.iconStroke} color={palette.accentText} />
                      <Text style={[styles.highlightText, { color: palette.accentText }]}>
                        Chat en vivo
                      </Text>
                    </View>
                  </View>

                  {/* Descripción en tarjeta cristalina */}
                  <GlassCard blur={false} radius={20} contentStyle={styles.descCard}>
                    <Text style={[styles.descKicker, { color: palette.accentText }]}>
                      Sobre esta pieza
                    </Text>
                    <Text style={[styles.description, { color: palette.secondary }]}>
                      {product.description}
                    </Text>
                  </GlassCard>

                  {/* Tarjeta del vendedor */}
                  <GlassCard blur={false} radius={22} contentStyle={styles.sellerRow}>
                    <InitialsAvatar
                      name={product.sellerName}
                      role="seller"
                      size={48}
                      showRoleBadge
                    />
                    <View style={styles.sellerCopy}>
                      <Text style={[styles.sellerKicker, { color: palette.accentText }]}>
                        Vendedor en NÜVA
                      </Text>
                      <Text style={[styles.sellerName, { color: palette.ink }]}>
                        {product.sellerName}
                      </Text>
                      <LiveBadge label="Disponible para consultas" />
                    </View>
                  </GlassCard>

                  {error ? (
                    <Text style={[styles.errorText, { color: palette.errorText }]}>{error}</Text>
                  ) : null}
                </GlassCard>
              </Animated.View>
            </ScrollView>

            {user?.role === 'client' ? (
              <Animated.View
                entering={FadeInUp.delay(motionTokens.staggerMs * 2)
                  .duration(motionTokens.normalMs)
                  .reduceMotion(ReduceMotion.System)}
                style={styles.footer}
              >
                <PrimaryButton
                  variant="primary"
                  label={openingChat ? 'Abriendo chat…' : 'Preguntar al vendedor'}
                  loading={openingChat}
                  leading={
                    !openingChat ? (
                      <MessageCircle
                        size={19}
                        strokeWidth={glassTokens.iconStroke}
                        color={palette.inkOnAccent}
                      />
                    ) : undefined
                  }
                  onPress={() => {
                    void consult();
                  }}
                />
              </Animated.View>
            ) : null}
          </>
        ) : null}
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
  topBar: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacingTokens.screenMargin,
  },
  spacer: {
    width: 48,
  },
  skeletonWrap: {
    paddingHorizontal: spacingTokens.screenMargin,
    paddingTop: spacingTokens.xs,
    gap: 14,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacingTokens.md,
  },
  scroll: {
    paddingHorizontal: spacingTokens.screenMargin,
    paddingBottom: 24,
  },
  heroWrap: {
    width: '100%',
  },
  heroFrame: {
    aspectRatio: 1.05,
    width: '100%',
  },
  heroCatBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
  },
  heroCatText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 12,
  },
  heroPriceBadge: {
    position: 'absolute',
    bottom: 28,
    right: 14,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1.4,
  },
  heroPriceText: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 20,
  },
  sheetWrap: {
    width: '100%',
    marginTop: -20,
  },
  sheet: {
    padding: 20,
    gap: 14,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 2,
  },
  name: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  highlightsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  highlightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: glassTokens.radii.pill,
  },
  highlightText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 11.5,
  },
  descCard: {
    padding: 16,
    gap: 6,
  },
  descKicker: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 12,
  },
  description: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 14.5,
    lineHeight: 22,
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  sellerCopy: {
    flex: 1,
    gap: 2,
  },
  sellerKicker: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 11.5,
  },
  sellerName: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 15.5,
  },
  errorText: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 13.5,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: spacingTokens.screenMargin,
    paddingTop: 10,
    paddingBottom: 14,
  },
});
