import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, RefreshCw, ShoppingBag, Store } from 'lucide-react-native';
import Animated, {
  FadeInLeft,
  FadeInRight,
  ReduceMotion,
} from 'react-native-reanimated';
import type { UserRole } from '../../features/auth/domain/entities/User';
import type { Message } from '../../features/chat/domain/entities/Message';
import { glassTokens, motionTokens, typographyTokens, useNuvaTheme } from '../theme';

interface MessageBubbleProps {
  message: Message;
  mine: boolean;
  role?: UserRole;
  onRetry?: (message: Message) => void;
}

export function MessageBubble({
  message,
  mine,
  role = 'client',
  onRetry,
}: MessageBubbleProps) {
  const { palette } = useNuvaTheme();
  const sentAt = new Date(message.createdAt);
  const timeText = sentAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const isSeller = role === 'seller';
  const ownGradient = isSeller ? palette.roleSellerBubble : palette.roleClientBubble;
  const ownShadow = isSeller ? palette.shadowSeller : palette.shadowClient;
  const RoleIcon = isSeller ? Store : ShoppingBag;

  const entrance = (mine ? FadeInRight : FadeInLeft)
    .duration(motionTokens.normalMs)
    .easing(motionTokens.easeOutCubic)
    .reduceMotion(ReduceMotion.System);

  return (
    <Animated.View
      entering={entrance}
      style={[styles.row, mine ? styles.rowMine : styles.rowTheirs]}
    >
      <View
        style={[
          styles.bubble,
          mine ? styles.bubbleMine : styles.bubbleTheirs,
          mine
            ? ownShadow
            : [
                palette.shadowCard,
                {
                  backgroundColor: palette.glassFillStrong,
                  borderWidth: 1.3,
                  borderColor: palette.outerRim,
                },
              ],
        ]}
      >
        {mine ? (
          <>
            <LinearGradient
              pointerEvents="none"
              colors={ownGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View pointerEvents="none" style={styles.ownTopRim} />
          </>
        ) : (
          <LinearGradient
            pointerEvents="none"
            colors={palette.specular}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.7, y: 0.6 }}
            style={styles.theirsSpecular}
          />
        )}

        <Text
          style={[
            styles.content,
            { color: mine ? palette.inkOnAccent : palette.ink },
          ]}
        >
          {message.content}
        </Text>

        <View style={styles.meta}>
          {mine ? (
            <View style={styles.roleTag}>
              <RoleIcon
                size={11}
                strokeWidth={glassTokens.iconStroke}
                color="rgba(255,255,255,0.88)"
              />
              <Text style={styles.roleTagText}>{isSeller ? 'Vendedor' : 'Cliente'}</Text>
            </View>
          ) : null}

          <Text
            style={[
              styles.time,
              {
                color: mine ? 'rgba(255, 255, 255, 0.88)' : palette.secondary,
              },
            ]}
          >
            {timeText}
          </Text>

          {mine && message.status !== 'sending' && message.status !== 'failed' ? (
            <Check size={12} strokeWidth={2.2} color="rgba(255,255,255,0.90)" />
          ) : null}

          {message.status === 'sending' ? (
            <Text style={styles.sending}>Enviando…</Text>
          ) : message.status === 'failed' && onRetry ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Reintentar envío del mensaje"
              onPress={() => onRetry(message)}
              style={styles.retryBtn}
            >
              <RefreshCw size={12} strokeWidth={glassTokens.iconStroke} color={palette.inkOnAccent} />
              <Text style={styles.retryText}>Reintentar</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginBottom: 11,
    maxWidth: '83%',
  },
  rowMine: {
    alignSelf: 'flex-end',
  },
  rowTheirs: {
    alignSelf: 'flex-start',
  },
  bubble: {
    borderRadius: 23,
    paddingHorizontal: 16,
    paddingVertical: 12,
    overflow: 'hidden',
  },
  bubbleMine: {
    borderBottomRightRadius: 6,
  },
  bubbleTheirs: {
    borderBottomLeftRadius: 6,
  },
  ownTopRim: {
    position: 'absolute',
    top: 0,
    left: 14,
    right: 14,
    height: 1.2,
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
  },
  theirsSpecular: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 20,
  },
  content: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 14.5,
    lineHeight: 21,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
    marginTop: 6,
  },
  roleTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    opacity: 0.92,
  },
  roleTagText: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 11,
  },
  time: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 11,
  },
  sending: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 11,
  },
  retryBtn: {
    minHeight: 28,
    paddingHorizontal: 8,
    borderRadius: glassTokens.radii.pill,
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  retryText: {
    color: '#FFFFFF',
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 11,
  },
});
