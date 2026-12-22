import { Suspense } from 'react';
import { AppShell } from '@/components/app-shell';
import { ProfileScreen } from '@/components/profile/profile-screen';

export const metadata = { title: 'You · Almirah' };

export default function ProfilePage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="skeleton" style={{ height: 420, borderRadius: 20 }} aria-busy="true" />}>
        <ProfileScreen />
      </Suspense>
    </AppShell>
  );
}
