import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ShoppingBag, Store } from 'lucide-react-native';
import type { UserRole } from '../../features/auth/domain/entities/User';
import { glassTokens, typographyTokens, useNuvaTheme } from '../theme';

interface InitialsAvatarProps {
  name: string;
  role?: UserRole;
  size?: number;
  showRoleBadge?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? 'N';
  const second = parts[1]?.[0] ?? '';
  return (first + second).toUpperCase();
}

export function InitialsAvatar({
  name,
  role = 'client',
  size = 44,
  showRoleBadge = false,
}: InitialsAvatarProps) {
  const { palette } = useNuvaTheme();
  const isSeller = role === 'seller';
  const gradientColors = isSeller ? palette.roleSellerBubble : palette.roleClientBubble;
  const RoleIcon = isSeller ? Store : ShoppingBag;
  const roleLabel = isSeller ? 'Vendedor' : 'Cliente';
  const radius = Math.round(size * 0.38);

  return (
    <View
      accessibilityLabel={`${name}, ${roleLabel}`}
      style={{ width: size, height: size }}
    >
      <View
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
            borderRadius: radius,
          },
        ]}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <Text
          style={[
            styles.initials,
            {
              color: palette.inkOnAccent,
              fontSize: Math.max(13, Math.round(size * 0.36)),
            },
          ]}
        >
          {getInitials(name)}
        </Text>
      </View>

      {showRoleBadge ? (
        <View
          style={[
            styles.roleBadge,
            {
              backgroundColor: palette.background[0],
              borderColor: isSeller ? palette.roleSeller : palette.roleClient,
            },
          ]}
        >
          <RoleIcon
            size={Math.max(10, Math.round(size * 0.2))}
            strokeWidth={glassTokens.iconStroke}
            color={isSeller ? palette.roleSellerText : palette.accentText}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: typographyTokens.displayFont,
  },
  roleBadge: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
