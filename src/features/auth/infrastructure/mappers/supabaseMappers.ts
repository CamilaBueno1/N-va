import type { User, UserRole } from '../../domain/entities/User';

export const mapSupabaseUser = (id: string, profile: Record<string, unknown>): User => ({
  id,
  name: String(profile.name ?? 'Usuario NÜVA'),
  role: (profile.role === 'seller' ? 'seller' : 'client') as UserRole,
  createdAt: String(profile.created_at ?? new Date().toISOString()),
});
