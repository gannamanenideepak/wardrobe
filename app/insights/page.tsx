import { AppShell } from '@/components/app-shell';
import { InsightsScreen } from '@/components/insights/insights-screen';

export const metadata = { title: 'Insights · Almirah' };

export default function InsightsPage() {
  return (
    <AppShell>
      <InsightsScreen />
    </AppShell>
  );
}
