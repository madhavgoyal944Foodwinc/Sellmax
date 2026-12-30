import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import AdminShell from './shell';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let session;
  try { session = await requireAdmin(); }
  catch { redirect('/login?error=forbidden'); }

  return <AdminShell session={session}>{children}</AdminShell>;
}
