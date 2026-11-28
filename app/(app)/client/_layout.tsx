import React from 'react';
import { Tabs } from 'expo-router';
import { Compass, Heart, Home, MessageCircle, User } from 'lucide-react-native';
import { RequireSession } from '../../../src/features/auth/presentation/components/RequireSession';
import { glassTokens, useNuvaTheme } from '../../../src/core/theme';
import { FloatingGlassNavBar } from '../../../src/core/widgets';

export default function ClientLayout() {
  const { palette } = useNuvaTheme();
  return (
    <RequireSession role="client">
      <Tabs
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: palette.background[0] },
        }}
        tabBar={(props) => <FloatingGlassNavBar {...props} />}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Inicio',
            tabBarIcon: ({ color, size }) => (
              <Home size={size} strokeWidth={glassTokens.iconStroke} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="catalog"
          options={{
            title: 'Explorar',
            tabBarIcon: ({ color, size }) => (
              <Compass size={size} strokeWidth={glassTokens.iconStroke} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="conversations"
          options={{
            title: 'Mensajes',
            tabBarIcon: ({ color, size }) => (
              <MessageCircle size={size} strokeWidth={glassTokens.iconStroke} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="favorites"
          options={{
            title: 'Favoritos',
            tabBarIcon: ({ color, size }) => (
              <Heart size={size} strokeWidth={glassTokens.iconStroke} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Perfil',
            tabBarIcon: ({ color, size }) => (
              <User size={size} strokeWidth={glassTokens.iconStroke} color={color} />
            ),
          }}
        />
      </Tabs>
    </RequireSession>
  );
}
