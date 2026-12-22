import { AppShell } from '@/components/app-shell';
import { AddScreen } from '@/components/add/add-screen';

export const metadata = { title: 'Add clothes · Almirah' };

export default function AddPage() {
  return (
    <AppShell>
      <AddScreen />
    </AppShell>
  );
}
