import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import CreateWebsiteForm from './CreateWebsiteForm';

export default async function AdminCreateWebsitePage() {
  await requireAdmin();
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Link href="/admin/websites" className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">Create Website</h1>
          <p className="text-slate-500 text-sm">Set up a website for any business — creates their account and sends an invite.</p>
        </div>
      </div>
      <CreateWebsiteForm />
    </div>
  );
}
