import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const key = 'nuva_welcome_seen';

export async function hasSeenWelcome() {
  if (Platform.OS === 'web') return globalThis.localStorage?.getItem(key) === '1';
  return (await SecureStore.getItemAsync(key)) === '1';
}

export async function markWelcomeSeen() {
  if (Platform.OS === 'web') globalThis.localStorage?.setItem(key, '1');
  else await SecureStore.setItemAsync(key, '1');
}
