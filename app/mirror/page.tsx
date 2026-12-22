import { Suspense } from 'react';
import { AppShell } from '@/components/app-shell';
import { MirrorScreen } from '@/components/mirror/mirror-screen';

export const metadata = { title: 'Mirror · Almirah' };

export default function MirrorPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="skeleton" style={{ height: 500, borderRadius: 22 }} aria-busy="true" />}>
        <MirrorScreen />
      </Suspense>
    </AppShell>
  );
}
