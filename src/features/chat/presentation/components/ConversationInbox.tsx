import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowRight, MessageCircle, Search, X } from 'lucide-react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { useConversations } from '../hooks/useConversations';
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
  InitialsAvatar,
  LiveBadge,
  ShimmerLoader,
} from '../../../../core/widgets';
export function ConversationInbox() {
  const { palette } = useNuvaTheme();
  const { user, threads, error, refresh } = useConversations();
  const [query, setQuery] = useState('');
  const search = query.trim().toLocaleLowerCase();

  const items =
    threads?.filter(({ interlocutorName, productName }) =>
      `${interlocutorName} ${productName}`.toLocaleLowerCase().includes(search),
    ) ?? [];

  const isSeller = user?.role === 'seller';

  return (
    <AppBackground boutique>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
        <Animated.View
          entering={FadeInDown.duration(motionTokens.normalMs).reduceMotion(ReduceMotion.System)}
          style={styles.header}
        >
          <View style={styles.headerCopy}>
            <LiveBadge label="Mensajería en vivo" />
            <Text accessibilityRole="header" style={[styles.title, { color: palette.ink }]}>
              {isSeller ? 'Mensajes.' : 'Conversaciones.'}
            </Text>
          </View>

          {threads ? (
            <GlassCard blur={false} radius={glassTokens.radii.pill} contentStyle={styles.countPill}>
              <MessageCircle size={15} strokeWidth={glassTokens.iconStroke} color={palette.secondary} />
              <Text style={[styles.countText, { color: palette.ink }]}>{threads.length}</Text>
            </GlassCard>
          ) : null}
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(motionTokens.staggerMs)
            .duration(motionTokens.normalMs)
            .reduceMotion(ReduceMotion.System)}
          style={styles.searchWrap}
        >
          <GlassCard blur={false} radius={glassTokens.radii.pill} contentStyle={styles.searchInner}>
            <Search size={18} strokeWidth={glassTokens.iconStroke} color={palette.secondary} />
            <TextInput
              accessibilityLabel="Buscar conversaciones"
              placeholder="Buscar por persona o producto…"
              placeholderTextColor={palette.placeholder}
              value={query}
              onChangeText={setQuery}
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

        {error ? (
          <GlassCard blur={false} onPress={refresh} style={styles.retryWrap} contentStyle={styles.retry}>
            <Text style={[styles.error, { color: palette.errorText }]}>{error}</Text>
            <Text style={[styles.retryLabel, { color: palette.accentText }]}>Reintentar</Text>
          </GlassCard>
        ) : null}

        {threads === null && !error ? (
          <View style={styles.skeletonList}>
            {[0, 1, 2, 3].map((item) => (
              <ShimmerLoader key={item} height={80} borderRadius={glassTokens.radii.card} />
            ))}
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item, index }) => (
              <Animated.View
                entering={FadeInDown.delay(Math.min(index, 6) * motionTokens.staggerMs)
                  .duration(motionTokens.normalMs)
                  .easing(motionTokens.easeOutCubic)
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
                  contentStyle={styles.card}
                >
                  <InitialsAvatar
                    name={item.interlocutorName}
                    role={isSeller ? 'client' : 'seller'}
                    size={48}
                    showRoleBadge
                  />

                  <View style={styles.copy}>
                    <Text numberOfLines={1} style={[styles.name, { color: palette.ink }]}>
                      {item.interlocutorName}
                    </Text>
                    <View
                      style={[
                        styles.productPill,
                        { backgroundColor: isSeller ? palette.roleSellerSoft : palette.roleClientSoft },
                      ]}
                    >
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.product,
                          { color: isSeller ? palette.roleSellerText : palette.roleClientText },
                        ]}
                      >
                        {item.productName}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.trailing}>
                    <Text style={[styles.date, { color: palette.secondary }]}>
                      {new Date(item.createdAt).toLocaleDateString('es-EC', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </Text>
                    <ArrowRight size={16} strokeWidth={glassTokens.iconStroke} color={palette.secondary} />
                  </View>
                </GlassCard>
              </Animated.View>
            )}
            ListEmptyComponent={
              !error ? (
                <View style={styles.emptyWrap}>
                  <EmptyState
                    Icon={MessageCircle}
                    title={search ? 'Sin resultados' : 'Aún no tienes mensajes'}
                    subtitle={
                      search
                        ? 'Prueba buscando otro nombre o producto.'
                        : 'Aquí aparecerán tus conversaciones sobre productos.'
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
  screen: {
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
  headerCopy: {
    gap: 2,
  },
  title: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.6,
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  countText: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 13.5,
  },
  searchWrap: {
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
  retryWrap: {
    marginTop: 12,
  },
  retry: {
    padding: 14,
    gap: 4,
  },
  error: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 13,
  },
  retryLabel: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 13,
  },
  skeletonList: {
    gap: 12,
    paddingTop: 16,
  },
  list: {
    paddingTop: 16,
    paddingBottom: 118,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  copy: {
    flex: 1,
    gap: 5,
  },
  name: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 15.5,
  },
  productPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: glassTokens.radii.pill,
  },
  product: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 11.5,
  },
  trailing: {
    alignItems: 'flex-end',
    gap: 6,
  },
  date: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 11.5,
  },
  emptyWrap: {
    paddingTop: 24,
  },
});
