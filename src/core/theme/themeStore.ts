import { create } from 'zustand';
import { darkPalette, lightPalette, type NuvaPalette, type ThemeMode } from './tokens';

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  mode: 'light',
  setMode: (mode) => set({ mode }),
  toggleMode: () => set((state) => ({ mode: state.mode === 'light' ? 'dark' : 'light' })),
}));

export function getPalette(mode: ThemeMode = 'light'): NuvaPalette {
  return mode === 'dark' ? darkPalette : lightPalette;
}

export function useNuvaTheme(): {
  palette: NuvaPalette;
  mode: ThemeMode;
  toggleMode: () => void;
  setMode: (mode: ThemeMode) => void;
} {
  const mode = useThemeStore((state) => state.mode);
  const toggleMode = useThemeStore((state) => state.toggleMode);
  const setMode = useThemeStore((state) => state.setMode);
  return {
    palette: mode === 'dark' ? darkPalette : lightPalette,
    mode,
    toggleMode,
    setMode,
  };
}
