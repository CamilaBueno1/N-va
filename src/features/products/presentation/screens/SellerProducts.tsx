import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useIsFocused } from 'expo-router';
import { Package, Pencil, Plus } from 'lucide-react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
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
  EmptyState,
  GlassCard,
  GlassIconButton,
  ShimmerLoader,
} from '../../../../core/widgets';
import { ProductPhoto } from '../components/ProductPhoto';
import { getCategoryMeta } from '../constants/categories';

export default function SellerProducts() {
  const { palette } = useNuvaTheme();
  const user = useSessionStore((state) => state.user);
  const focused = useIsFocused();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || !focused) return;
    let active = true;
    container.products.getSeller
      .execute(user.id)
      .then((items) => {
        if (!active) return;
        setProducts(items);
        setError('');
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'No fue posible cargar tus productos.');
        }
      });
    return () => {
      active = false;
    };
  }, [focused, user]);

  return (
    <AppBackground boutique>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
        <Animated.View
          entering={FadeInDown.duration(motionTokens.normalMs).reduceMotion(ReduceMotion.System)}
          style={styles.header}
        >
          <View>
            <Text accessibilityRole="header" style={[styles.title, { color: palette.ink }]}>
              Mis productos.
            </Text>
            <Text style={[styles.subtitle, { color: palette.secondary }]}>
              Administra y actualiza tus publicaciones.
            </Text>
          </View>

          <GlassIconButton
            active
            round
            accessibilityLabel="Publicar producto"
            onPress={() => router.push('/seller/create')}
            icon={<Plus size={22} strokeWidth={glassTokens.iconStroke} color={palette.inkOnAccent} />}
          />
        </Animated.View>

        {error ? (
          <Text style={[styles.error, { color: palette.errorText }]}>{error}</Text>
        ) : null}

        {products === null && !error ? (
          <View style={styles.skeletonList}>
            {[0, 1, 2, 3].map((item) => (
              <ShimmerLoader key={item} height={94} borderRadius={glassTokens.radii.card} />
            ))}
          </View>
        ) : (
          <FlatList
            data={products ?? []}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
            renderItem={({ item, index }) => {
              const meta = getCategoryMeta(item.category);
              return (
                <Animated.View
                  entering={FadeInDown.delay(Math.min(index, 6) * motionTokens.staggerMs)
                    .duration(motionTokens.normalMs)
                    .easing(motionTokens.easeOutCubic)
                    .reduceMotion(ReduceMotion.System)}
                >
                  <GlassCard
                    blur={false}
                    onPress={() =>
                      router.push({ pathname: '/seller/create', params: { edit: item.id } })
                    }
                    accessibilityLabel={`Editar ${item.name}`}
                    contentStyle={styles.card}
                  >
                    <ProductPhoto product={item} style={styles.image} radius={18} />
                    <View style={styles.copy}>
                      <View
                        style={[
                          styles.catPill,
                          { backgroundColor: palette.roleSellerSoft },
                        ]}
                      >
                        <Text style={[styles.catText, { color: palette.roleSellerText }]}>
                          {meta.label}
                        </Text>
                      </View>
                      <Text numberOfLines={1} style={[styles.name, { color: palette.ink }]}>
                        {item.name}
                      </Text>
                      <Text style={[styles.price, { color: palette.roleSellerText }]}>
                        ${item.price.toFixed(2)}
                      </Text>
                    </View>
                    <View style={[styles.editBadge, { backgroundColor: palette.roleSellerSoft }]}>
                      <Pencil
                        size={16}
                        strokeWidth={glassTokens.iconStroke}
                        color={palette.roleSellerText}
                      />
                    </View>
                  </GlassCard>
                </Animated.View>
              );
            }}
            ListEmptyComponent={
              !error ? (
                <View style={styles.emptyWrap}>
                  <EmptyState
                    Icon={Package}
                    title="Sin publicaciones todavía"
                    subtitle="Publica tu primer producto para empezar a recibir consultas en vivo."
                    actionLabel="Publicar producto"
                    onAction={() => router.push('/seller/create')}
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
    paddingHorizontal: spacingTokens.screenMargin,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacingTokens.xs,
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
  error: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 13,
    marginTop: 10,
  },
  skeletonList: {
    gap: 12,
    paddingTop: 18,
  },
  list: {
    gap: 12,
    paddingTop: 16,
    paddingBottom: 118,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 14,
  },
  image: {
    width: 74,
    height: 74,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  catPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: glassTokens.radii.pill,
  },
  catText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 11,
  },
  name: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 15.5,
  },
  price: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 15.5,
  },
  editBadge: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrap: {
    paddingTop: 24,
  },
});
