import React, { Fragment } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, ArrowRight, MessageCircle, ShoppingBag } from 'lucide-react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { useChat } from '../hooks/useChat';
import { useTypingPresence } from '../hooks/useTypingPresence';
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
  ChatInput,
  EmptyState,
  GlassCard,
  GlassIconButton,
  InitialsAvatar,
  LiveBadge,
  MessageBubble,
  ShimmerLoader,
  TypingIndicator,
} from '../../../../core/widgets';
import { ProductPhoto } from '../../../products/presentation/components/ProductPhoto';

const QUICK_PROMPTS = [
  '¿Sigue disponible?',
  '¿Haces envíos hoy?',
  '¿Tienes más fotos?',
] as const;

export default function ChatScreen() {
  const { roomId, productId } = useLocalSearchParams<{ roomId: string; productId?: string }>();
  return roomId ? <ConversationThread key={`${roomId}-${productId ?? ''}`} /> : null;
}

function ConversationThread() {
  const { palette } = useNuvaTheme();
  const { roomId, product, productId, sellerId, contact } = useLocalSearchParams<{
    roomId: string;
    product?: string;
    productId?: string;
    sellerId?: string;
    contact?: string;
  }>();
  const user = useSessionStore((state) => state.user);
  const {
    activeRoomId,
    messages,
    historyLoading,
    draft,
    setDraft,
    error,
    connection,
    relatedProduct,
    listRef,
    onScroll,
    onContentSizeChange,
    send,
    retry,
    reconnect,
  } = useChat(roomId, user, productId, sellerId);

  const { otherTyping, notifyTyping } = useTypingPresence(activeRoomId, user?.id);

  const isSeller = user?.role === 'seller';
  const contactName =
    typeof contact === 'string' && contact.trim() ? contact : 'Conversación NÜVA';

  return (
    <AppBackground boutique>
      <SafeAreaView style={styles.safe}>
        {/* AppBar de vidrio tintado sutilmente según rol */}
        <Animated.View
          entering={FadeInDown.duration(motionTokens.fastMs).reduceMotion(ReduceMotion.System)}
          style={styles.headerWrap}
        >
          <GlassCard
            blur
            tint={isSeller ? 'seller' : 'client'}
            radius={28}
            contentStyle={styles.header}
          >
            <GlassIconButton
              accessibilityLabel="Volver"
              onPress={() =>
                router.canGoBack()
                  ? router.back()
                  : router.replace(isSeller ? '/seller/conversations' : '/client/conversations')
              }
              icon={<ArrowLeft size={20} strokeWidth={glassTokens.iconStroke} color={palette.ink} />}
            />

            <InitialsAvatar
              name={contactName}
              role={isSeller ? 'client' : 'seller'}
              size={44}
              showRoleBadge
            />

            <View style={styles.contactCopy}>
              <Text numberOfLines={1} style={[styles.name, { color: palette.ink }]}>
                {contactName}
              </Text>
              <LiveBadge
                tone={
                  connection === 'connected'
                    ? 'online'
                    : connection === 'connecting'
                      ? 'connecting'
                      : 'offline'
                }
                active={connection !== 'disconnected'}
                label={
                  otherTyping
                    ? 'escribiendo…'
                    : connection === 'connected'
                      ? 'En línea'
                      : connection === 'connecting'
                        ? 'Conectando…'
                        : 'Sin conexión'
                }
              />
            </View>
          </GlassCard>
        </Animated.View>

        {/* Tarjeta compacta del producto fijado */}
        <Animated.View
          entering={FadeInDown.delay(motionTokens.staggerMs)
            .duration(motionTokens.normalMs)
            .reduceMotion(ReduceMotion.System)}
          style={styles.pinnedWrap}
        >
          <GlassCard blur={false} radius={22} contentStyle={styles.pinnedProduct}>
            {relatedProduct ? (
              <ProductPhoto product={relatedProduct} style={styles.productThumb} radius={15} />
            ) : (
              <View
                style={[
                  styles.productThumb,
                  { backgroundColor: isSeller ? palette.roleSellerSoft : palette.roleClientSoft },
                ]}
              >
                <ShoppingBag
                  size={18}
                  strokeWidth={glassTokens.iconStroke}
                  color={isSeller ? palette.roleSellerText : palette.roleClientText}
                />
              </View>
            )}

            <View style={styles.productCopy}>
              <Text style={[styles.productKicker, { color: palette.secondary }]}>
                Consulta sobre
              </Text>
              <Text numberOfLines={1} style={[styles.productName, { color: palette.ink }]}>
                {relatedProduct?.name ?? product ?? 'Producto NÜVA'}
              </Text>
              {relatedProduct ? (
                <Text
                  style={[
                    styles.productPrice,
                    { color: isSeller ? palette.roleSellerText : palette.roleClientText },
                  ]}
                >
                  ${relatedProduct.price.toFixed(2)}
                </Text>
              ) : null}
            </View>

            {typeof productId === 'string' && !isSeller ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ver detalle del producto"
                onPress={() => router.push({ pathname: '/product/[id]', params: { id: productId } })}
                style={[
                  styles.viewProductPill,
                  {
                    backgroundColor: palette.roleClientSoft,
                    borderColor: palette.roleClientBorder,
                  },
                ]}
              >
                <Text style={[styles.viewProductText, { color: palette.roleClientText }]}>
                  Ver pieza
                </Text>
                <ArrowRight
                  size={13}
                  strokeWidth={glassTokens.iconStroke}
                  color={palette.roleClientText}
                />
              </Pressable>
            ) : null}
          </GlassCard>
        </Animated.View>

        {error ? (
          <View style={styles.bannerWrap}>
            <GlassCard blur={false} radius={18} contentStyle={styles.errorBanner}>
              <Text
                accessibilityLiveRegion="polite"
                style={[styles.errorText, { color: palette.errorText }]}
              >
                {error}
              </Text>
            </GlassCard>
          </View>
        ) : null}

        {connection === 'disconnected' ? (
          <Pressable
            accessibilityRole="button"
            onPress={reconnect}
            style={[styles.reconnectBtn, { backgroundColor: palette.glassFillStrong }]}
          >
            <Text style={[styles.reconnectText, { color: palette.accentText }]}>
              Reconectar chat
            </Text>
          </Pressable>
        ) : null}

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.messages}
          onContentSizeChange={onContentSizeChange}
          scrollEventThrottle={64}
          onScroll={onScroll}
          renderItem={({ item, index }) => {
            const mine = item.senderId === user?.id;
            const sentAt = new Date(item.createdAt);
            const previous = messages[index - 1];
            const showDate =
              !previous || sentAt.toDateString() !== new Date(previous.createdAt).toDateString();

            return (
              <Fragment>
                {showDate ? (
                  <View style={styles.dayWrap}>
                    <Text
                      style={[
                        styles.dayText,
                        {
                          color: palette.secondary,
                          backgroundColor: palette.glassFillStrong,
                          borderColor: palette.outerRim,
                        },
                      ]}
                    >
                      {sentAt.toLocaleDateString('es', {
                        day: 'numeric',
                        month: 'long',
                      })}
                    </Text>
                  </View>
                ) : null}

                <MessageBubble
                  message={item}
                  mine={mine}
                  role={user?.role ?? 'client'}
                  onRetry={retry}
                />
              </Fragment>
            );
          }}
          ListFooterComponent={otherTyping ? <TypingIndicator label="escribiendo…" /> : undefined}
          ListEmptyComponent={
            historyLoading && !error ? (
              <View accessibilityLabel="Cargando mensajes" style={styles.historySkeleton}>
                <ShimmerLoader width="64%" height={52} borderRadius={20} />
                <ShimmerLoader width="56%" height={52} borderRadius={20} style={styles.skelRight} />
                <ShimmerLoader width="72%" height={52} borderRadius={20} />
              </View>
            ) : !error ? (
              <View style={styles.emptyWrap}>
                <EmptyState
                  Icon={MessageCircle}
                  title="Haz tu primera pregunta"
                  subtitle="Tu conversación se guardará en el historial en cuanto envíes tu primer mensaje."
                />
                {!isSeller ? (
                  <View style={styles.quickRow}>
                    {QUICK_PROMPTS.map((prompt) => (
                      <Pressable
                        key={prompt}
                        accessibilityRole="button"
                        onPress={() => setDraft(prompt)}
                        style={[
                          styles.quickChip,
                          palette.shadowCard,
                          {
                            backgroundColor: palette.glassFillStrong,
                            borderColor: palette.roleClientBorder,
                          },
                        ]}
                      >
                        <Text style={[styles.quickChipText, { color: palette.roleClientText }]}>
                          {prompt}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
            ) : undefined
          }
        />

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.composerWrap}>
            <ChatInput
              value={draft}
              onChangeText={(text) => {
                setDraft(text);
                notifyTyping(text.trim().length > 0);
              }}
              onSend={() => {
                notifyTyping(false);
                void send();
              }}
            />
          </View>
        </KeyboardAvoidingView>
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
  headerWrap: {
    paddingHorizontal: spacingTokens.screenMargin - 4,
    paddingTop: spacingTokens.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 10,
  },
  contactCopy: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 20,
    lineHeight: 24,
  },
  pinnedWrap: {
    paddingHorizontal: spacingTokens.screenMargin - 4,
    marginTop: 10,
  },
  pinnedProduct: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 12,
  },
  productThumb: {
    width: 50,
    height: 50,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productCopy: {
    flex: 1,
    gap: 1,
  },
  productKicker: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 11,
  },
  productName: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 14.5,
  },
  productPrice: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 14,
  },
  viewProductPill: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewProductText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 12,
  },
  bannerWrap: {
    paddingHorizontal: spacingTokens.screenMargin - 4,
    marginTop: 8,
  },
  errorBanner: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  errorText: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 13,
  },
  reconnectBtn: {
    alignSelf: 'center',
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: glassTokens.radii.pill,
    justifyContent: 'center',
    marginTop: 8,
  },
  reconnectText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 13,
  },
  messages: {
    flexGrow: 1,
    paddingHorizontal: spacingTokens.screenMargin - 4,
    paddingTop: 16,
    paddingBottom: 12,
  },
  dayWrap: {
    alignItems: 'center',
    marginVertical: 10,
  },
  dayText: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 12,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
    overflow: 'hidden',
  },
  historySkeleton: {
    gap: 12,
    paddingVertical: 14,
  },
  skelRight: {
    alignSelf: 'flex-end',
  },
  emptyWrap: {
    marginTop: 28,
    gap: 14,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  quickChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: glassTokens.radii.pill,
    borderWidth: 1,
  },
  quickChipText: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 12.5,
  },
  composerWrap: {
    paddingHorizontal: spacingTokens.screenMargin - 4,
    paddingTop: 6,
    paddingBottom: 12,
  },
});
