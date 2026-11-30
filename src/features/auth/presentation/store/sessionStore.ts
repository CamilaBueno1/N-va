import { create } from 'zustand';
import type { User } from '../../domain/entities/User';

interface SessionState {
  user: User | null;
  hydrationComplete: boolean;
  setUser: (user: User | null) => void;
  setHydrationComplete: (complete: boolean) => void;
  clear: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  user: null,
  hydrationComplete: false,
  setUser: (user) => set({ user }),
  setHydrationComplete: (hydrationComplete) => set({ hydrationComplete }),
  clear: () => set({ user: null }),
}));
