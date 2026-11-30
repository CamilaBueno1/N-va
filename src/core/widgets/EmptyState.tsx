import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { glassTokens, spacingTokens, typographyTokens, useNuvaTheme } from '../theme';
import { GlassCard } from './GlassCard';
import { PrimaryButton } from './PrimaryButton';

interface EmptyStateProps {
  Icon: LucideIcon;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  Icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { palette } = useNuvaTheme();

  return (
    <GlassCard blur={false} contentStyle={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: palette.accentSoft }]}>
        <Icon size={26} strokeWidth={glassTokens.iconStroke} color={palette.accentText} />
      </View>

      <Text style={[styles.title, { color: palette.ink }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: palette.secondary }]}>{subtitle}</Text>

      {actionLabel && onAction ? (
        <PrimaryButton label={actionLabel} onPress={onAction} style={styles.cta} />
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    paddingHorizontal: spacingTokens.md,
    paddingVertical: spacingTokens.lg,
    gap: spacingTokens.xs,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontFamily: typographyTokens.displayFont,
    fontSize: typographyTokens.scale.h2,
    lineHeight: typographyTokens.lineHeight.h2,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: typographyTokens.scale.chat,
    lineHeight: typographyTokens.lineHeight.chat,
    textAlign: 'center',
    maxWidth: 280,
  },
  cta: {
    marginTop: spacingTokens.xs,
    alignSelf: 'center',
  },
});
