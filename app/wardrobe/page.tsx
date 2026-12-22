import { AppShell } from '@/components/app-shell';
import { WardrobeScreen } from '@/components/wardrobe/wardrobe-screen';

export const metadata = { title: 'Wardrobe · Almirah' };

export default function WardrobePage() {
  return (
    <AppShell>
      <WardrobeScreen />
    </AppShell>
  );
}
