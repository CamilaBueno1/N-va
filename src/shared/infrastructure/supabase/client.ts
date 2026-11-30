import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';
import { environment, missingSupabaseConfiguration } from '../config/environment';

let configuredClient: ReturnType<typeof createClient> | null = null;

export function getSupabaseClient() {
  const missing = missingSupabaseConfiguration();
  if (missing.length) {
    throw new Error(`Configuración pendiente: ${missing.join(', ')}`);
  }
  if (!configuredClient) {
    configuredClient = createClient(environment.supabaseUrl, environment.supabasePublishableKey, {
      auth: {
        storage: Platform.OS === 'web' ? undefined : {
          getItem: SecureStore.getItemAsync,
          setItem: SecureStore.setItemAsync,
          removeItem: SecureStore.deleteItemAsync,
        },
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
  return configuredClient as any;
}
