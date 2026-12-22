import { AppShell } from '@/components/app-shell';
import { PlannerScreen } from '@/components/planner/planner-screen';

export const metadata = { title: 'Week planner · Almirah' };

export default function PlannerPage() {
  return (
    <AppShell>
      <PlannerScreen />
    </AppShell>
  );
}
