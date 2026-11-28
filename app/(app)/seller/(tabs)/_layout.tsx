import React from 'react';
import { Tabs } from 'expo-router';
import { BarChart3, Home, MessageCircle, Package, User } from 'lucide-react-native';
import { glassTokens, useNuvaTheme } from '../../../../src/core/theme';
import { FloatingGlassNavBar } from '../../../../src/core/widgets';

export default function SellerTabs() {
  const { palette } = useNuvaTheme();
  return (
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
        name="products"
        options={{
          title: 'Mis productos',
          tabBarIcon: ({ color, size }) => (
            <Package size={size} strokeWidth={glassTokens.iconStroke} color={color} />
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
        name="statistics"
        options={{
          title: 'Estadísticas',
          tabBarIcon: ({ color, size }) => (
            <BarChart3 size={size} strokeWidth={glassTokens.iconStroke} color={color} />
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
  );
}
