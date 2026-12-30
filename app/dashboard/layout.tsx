import { redirect } from 'next/navigation';
import DashboardShell from './shell';
import { getClientFromSession, getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Admin / super-admin users have no Client record — send them to their panel
  const rawSession = await getSession();
  if (!rawSession) redirect('/login');
  if (['ADMIN', 'SUPER_ADMIN'].includes(rawSession.user.role as string)) {
    redirect('/admin');
  }

  let client, session;
  try {
    ({ client, session } = await getClientFromSession());
  } catch {
    redirect('/login');
  }

  if (!client.onboardingDone) {
    redirect('/onboarding');
  }

  const newLeadsCount = await db.lead.count({
    where: { clientId: client.id, status: 'NEW' },
  });

  return (
    <DashboardShell client={{ ...client, _leadsCount: newLeadsCount }} session={session}>
      {children}
    </DashboardShell>
  );
}
