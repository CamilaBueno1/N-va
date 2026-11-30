import { Account, Client } from 'appwrite';
import { environment } from '../../../../shared/infrastructure/config/environment';
import { getSupabaseClient } from '../../../../shared/infrastructure/supabase/client';

interface AppwriteSession {
  secret: string;
  expire: string;
}

let cached: { userId: string; session: Promise<AppwriteSession> } | undefined;

export async function invokeAppwriteChat<T>(body: object): Promise<T> {
  const { data, error } = await getSupabaseClient().functions.invoke('appwrite-chat', { body });
  if (error || data == null) {
    const response = error?.context;
    const detail = response instanceof Response ? await response.json().catch(() => null) : null;
    throw new Error(detail?.error ?? 'No se pudo conectar con el servicio de Appwrite.');
  }
  return data as T;
}

export async function getAppwriteClient() {
  if (!environment.appwriteProjectId || !environment.appwriteDatabaseId || !environment.appwriteMessagesTableId) {
    throw new Error('Completa la configuración pública de Appwrite.');
  }
  const { data: { session } } = await getSupabaseClient().auth.getSession();
  if (!session) throw new Error('Sesión expirada. Vuelve a iniciar sesión.');

  if (!cached || cached.userId !== session.user.id) {
    cached = undefined;
  } else if (Date.parse((await cached.session).expire) <= Date.now() + 60_000) {
    cached = undefined;
  }

  const current = cached ??= {
    userId: session.user.id,
    session: invokeAppwriteChat<AppwriteSession>({ action: 'session' }),
  };
  let appwriteSession: AppwriteSession;
  try {
    appwriteSession = await current.session;
  } catch (error) {
    if (cached === current) cached = undefined;
    throw error;
  }
  if (cached !== current) throw new Error('La sesión cambió. Vuelve a abrir el chat.');
  return createClient(appwriteSession.secret);
}

function createClient(secret: string) {
  return new Client()
    .setEndpoint(environment.appwriteEndpoint)
    .setProject(environment.appwriteProjectId)
    .setSession(secret);
}

export async function closeAppwriteSession() {
  const current = cached;
  cached = undefined;
  if (!current) return;
  const session = await current.session;
  await new Account(createClient(session.secret)).deleteSession({ sessionId: 'current' });
}
