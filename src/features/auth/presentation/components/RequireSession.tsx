import type { ReactNode } from 'react';
import { Redirect } from 'expo-router';
import type { UserRole } from '../../domain/entities/User';
import { getHomeRouteForRole } from '../../../../core/router';
import { useSessionStore } from '../store/sessionStore';

export function RequireSession({ children, role }: { children: ReactNode; role?: UserRole }) {
  const { user, hydrationComplete } = useSessionStore();
  if (!hydrationComplete) return null;
  if (!user) return <Redirect href="/welcome" />;
  if (role && user.role !== role) return <Redirect href={getHomeRouteForRole(user.role)} />;
  return children;
}
