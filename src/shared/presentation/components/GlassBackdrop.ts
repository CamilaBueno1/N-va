import { createContext, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

export const GlassBackdrop = createContext<RefObject<ComponentRef<typeof View> | null> | undefined>(undefined);
