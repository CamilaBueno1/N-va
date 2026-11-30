import { router } from 'expo-router';
import type { User, UserRole } from '../../features/auth/domain/entities/User';

export type RoleQueryParam = 'cliente' | 'vendedor' | 'client' | 'seller';

export function parseRoleParam(raw?: string | string[]): UserRole {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return 'client';
  const normalized = value.trim().toLowerCase();
  if (normalized === 'seller' || normalized === 'vendedor') {
    return 'seller';
  }
  return 'client';
}

export function toRoleQueryParam(role: UserRole): 'cliente' | 'vendedor' {
  return role === 'seller' ? 'vendedor' : 'cliente';
}

export function getRoleDisplayLabel(role: UserRole): 'cliente' | 'vendedor' {
  return role === 'seller' ? 'vendedor' : 'cliente';
}

export function getHomeRouteForRole(role: UserRole): '/client' | '/seller' {
  return role === 'seller' ? '/seller' : '/client';
}

export function resolveSessionRedirect(user: User | null): '/welcome' | '/client' | '/seller' {
  if (!user) return '/welcome';
  return getHomeRouteForRole(user.role);
}

export function navigateToLoginWithRole(role: UserRole) {
  router.push({
    pathname: '/login',
    params: { role: toRoleQueryParam(role) },
  });
}

export function navigateToRegisterWithRole(role: UserRole) {
  router.push({
    pathname: '/register',
    params: { role: toRoleQueryParam(role) },
  });
}

export function redirectToRealProfileHome(user: User) {
  router.replace(getHomeRouteForRole(user.role));
}

export function redirectAfterLogout() {
  router.replace('/welcome');
}
