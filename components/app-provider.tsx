'use client';

import { useEffect, type ReactNode } from 'react';
import { useAlmirah } from '@/lib/store';

export function AppProvider({ children }: { children: ReactNode }) {
  const initialize = useAlmirah((state) => state.initialize);
  useEffect(() => { void initialize(); }, [initialize]);
  return children;
}
