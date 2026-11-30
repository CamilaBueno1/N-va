import type { AuthRepository } from '../../domain/repositories/AuthRepository';
import type { User, UserRole } from '../../domain/entities/User';
import { getSupabaseClient } from '../../../../shared/infrastructure/supabase/client';
import { mapSupabaseUser } from '../mappers/supabaseMappers';

export class SupabaseAuthRepository implements AuthRepository {
  constructor(private readonly closeChatSession?: () => Promise<void>) {}

  async register(name: string, email: string, password: string, role: UserRole): Promise<User> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, role } },
    });
    if (error) throw error;
    if (!data.user) throw new Error('No se pudo crear la cuenta.');
    if (!data.session) {
      throw new Error('Cuenta creada. Confirma tu correo desde el enlace que te enviamos antes de iniciar sesión.');
    }
    return this.getProfile(data.user.id);
  }

  async login(email: string, password: string): Promise<User> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (!data.user) throw new Error('Credenciales inválidas.');
    return this.getProfile(data.user.id);
  }

  private async getProfile(userId: string): Promise<User> {
    const { data: profile, error: profileError } = await getSupabaseClient()
      .from('profiles')
      .select('name, role, created_at')
      .eq('id', userId)
      .single();
    if (profileError) throw profileError;
    return mapSupabaseUser(userId, profile as Record<string, unknown>);
  }

  async logout() {
    const { error } = await getSupabaseClient().auth.signOut();
    if (error) throw error;
    await this.closeChatSession?.().catch(() => undefined);
  }

  async getCurrentUser(): Promise<User | null> {
    const supabase = getSupabaseClient();
    const { data } = await supabase.auth.getSession();
    if (!data.session?.user) return null;
    const { data: profile } = await supabase
      .from('profiles')
      .select('name, role, created_at')
      .eq('id', data.session.user.id)
      .single();
    if (!profile) return null;
    return mapSupabaseUser(data.session.user.id, profile as Record<string, unknown>);
  }
}
