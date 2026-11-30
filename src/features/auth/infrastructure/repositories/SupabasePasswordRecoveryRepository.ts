import { createClient } from '@supabase/supabase-js';
import type { PasswordRecoveryRepository, RecoveryCredentials } from '../../domain/repositories/PasswordRecoveryRepository';
import { environment, missingSupabaseConfiguration } from '../../../../shared/infrastructure/config/environment';

function createRecoveryClient() {
  if (missingSupabaseConfiguration().length) throw new Error('La recuperación de contraseña no está configurada.');
  return createClient(environment.supabaseUrl, environment.supabasePublishableKey, {
    auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false, storageKey: 'nuva-password-recovery' },
  });
}

export class SupabasePasswordRecoveryRepository implements PasswordRecoveryRepository {
  private recovery: ReturnType<typeof createRecoveryClient> | undefined;

  async request(email: string, redirectTo: string) {
    const { error } = await createRecoveryClient().auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw new Error('No se pudo solicitar el enlace. Inténtalo de nuevo en unos minutos.');
  }

  async open(credentials: RecoveryCredentials) {
    this.recovery = undefined;
    const client = createRecoveryClient();
    const { data, error } = 'tokenHash' in credentials
      ? await client.auth.verifyOtp({ token_hash: credentials.tokenHash, type: 'recovery' })
      : await client.auth.setSession({ access_token: credentials.accessToken, refresh_token: credentials.refreshToken });
    if (error || !data.session) throw new Error('El enlace venció o ya se utilizó. Solicita otro.');
    this.recovery = client;
  }

  async update(password: string) {
    const client = this.recovery;
    if (!client) throw new Error('Abre primero el enlace de recuperación que recibiste.');
    const { error } = await client.auth.updateUser({ password });
    if (error) throw new Error(error.code === 'same_password'
      ? 'Usa una contraseña diferente a la anterior.'
      : 'No se pudo cambiar la contraseña. Revisa el enlace e inténtalo otra vez.');
    this.recovery = undefined;
    await client.auth.signOut({ scope: 'local' }).catch(() => undefined);
  }
}
