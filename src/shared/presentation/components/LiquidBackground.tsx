import React, { type ReactNode } from 'react';
import { AppBackground } from '../../../core/widgets/AppBackground';

export function LiquidBackground({
  children,
  boutique,
}: {
  children: ReactNode;
  boutique?: boolean;
}) {
  return <AppBackground boutique={boutique}>{children}</AppBackground>;
}
