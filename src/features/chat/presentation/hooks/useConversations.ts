import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useIsFocused } from 'expo-router';
import { container } from '../../../../di/container';
import type { Conversation } from '../../domain/entities/Conversation';
import { useSessionStore } from '../../../auth/presentation/store/sessionStore';

export function useConversations() {
  const user = useSessionStore((state) => state.user);
  const focused = useIsFocused();
  const [threads, setThreads] = useState<Conversation[] | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!user || !focused) return;
    let active = true;
    let pending = false;
    let foreground = AppState.currentState !== 'background';
    const refresh = async (initial = false) => {
      if (!active || pending || (!foreground && !initial)) return;
      pending = true;
      try {
        const items = await container.conversations.getAll.execute(user.id);
        if (active) {
          setThreads(items);
          setError('');
        }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : 'No se pudieron cargar las conversaciones.');
      } finally {
        pending = false;
      }
    };

    void refresh(true);
    const timer = setInterval(() => { void refresh(); }, 5000);
    const appState = AppState.addEventListener('change', (state) => {
      foreground = state === 'active';
      if (foreground) void refresh();
    });
    return () => {
      active = false;
      clearInterval(timer);
      appState.remove();
    };
  }, [attempt, focused, user]);

  return { user, threads, error, refresh: () => setAttempt((current) => current + 1) };
}
