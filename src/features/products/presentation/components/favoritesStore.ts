import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type Favorites = {
  byAccount: Record<string, string[]>;
  toggle: (accountId: string, productId: string) => void;
};

export const noFavorites: readonly string[] = [];

export const useFavorites = create<Favorites>()(persist(
  (set) => ({
    byAccount: {},
    toggle: (accountId, productId) => set(({ byAccount }) => {
      const current = byAccount[accountId] ?? noFavorites;
      return {
        byAccount: {
          ...byAccount,
          [accountId]: current.includes(productId)
            ? current.filter((id) => id !== productId)
            : [...current, productId],
        },
      };
    }),
  }),
  {
    name: 'nuva_favorites',
    storage: createJSONStorage(() => Platform.OS === 'web' ? globalThis.localStorage : {
      getItem: SecureStore.getItemAsync,
      setItem: SecureStore.setItemAsync,
      removeItem: SecureStore.deleteItemAsync,
    }),
  },
));
