import React, { type ReactNode } from 'react';
import { AppBackground } from '../../../core/widgets/AppBackground';

export function AnimatedBackground({ children }: { children: ReactNode }) {
  return <AppBackground>{children}</AppBackground>;
}
