export type ChatProvider = 'supabase' | 'appwrite';

export const environment = {
  chatProvider: (process.env.EXPO_PUBLIC_CHAT_PROVIDER ?? 'supabase') as ChatProvider,
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabasePublishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',
  appwriteEndpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT ?? 'https://cloud.appwrite.io/v1',
  appwriteProjectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID ?? '',
  appwriteDatabaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID ?? '',
  appwriteMessagesTableId: process.env.EXPO_PUBLIC_APPWRITE_MESSAGES_TABLE_ID ?? '',
};

export function missingSupabaseConfiguration(): string[] {
  const missing: string[] = [];
  if (!environment.supabaseUrl) missing.push('EXPO_PUBLIC_SUPABASE_URL');
  if (!environment.supabasePublishableKey) missing.push('EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
  return missing;
}
