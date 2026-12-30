import { db } from '@/lib/db';
import { formatDate, categoryLabel, statusColor } from '@/lib/utils';
import Link from 'next/link';
import { Search, Download } from 'lucide-react';

type SearchParams = { search?: string; plan?: string; status?: string; };

export default async function AdminClientsPage({ searchParams }: { searchParams: SearchParams }) {
  const { search, plan, status } = searchParams;

  const where: any = {};
  if (search) {
    where.OR = [
      { businessName: { contains: search, mode: 'insensitive' } },
      { city: { contains: search, mode: 'insensitive' } },
      { user: { email: { contains: search, mode: 'insensitive' } } },
    ];
  }
  if (plan || status) {
    where.subscription = {};
    if (plan)   where.subscription.plan   = plan;
    if (status) where.subscription.status = status;
  }

  const clients = await db.client.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      user: { select: { email: true, phone: true, createdAt: true } },
      subscription: { select: { plan: true, status: true, currentPeriodEnd: true } },
      _count: { select: { leads: true, creatives: true, campaigns: true } },
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">Clients ({clients.length})</h1>
          <p className="text-slate-500 text-sm">Manage all business accounts on the platform.</p>
        </div>
        <a href="/api/admin/clients/export"
          className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-50 transition-colors">
          <Download size={14} /> Export CSV
        </a>
      </div>

      {/* Filters */}
      <form className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input name="search" defaultValue={search} placeholder="Search by name, city or email..."
            className="input pl-9 text-sm" />
        </div>
        <select name="plan" defaultValue={plan ?? ''}
          className="input w-36 text-sm">
          <option value="">All Plans</option>
          <option value="STARTER">Starter</option>
          <option value="GROWTH">Growth</option>
          <option value="PROFESSIONAL">Professional</option>
        </select>
        <select name="status" defaultValue={status ?? ''}
          className="input w-36 text-sm">
          <option value="">All Statuses</option>
          <option value="TRIAL">Trial</option>
          <option value="ACTIVE">Active</option>
          <option value="PAST_DUE">Past Due</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <button type="submit" className="btn-primary text-sm px-4 py-2">Filter</button>
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-5 py-3 text-xs font-bold text-slate-500 uppercase">Business</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase hidden md:table-cell">Category</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Plan</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Activity</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase hidden lg:table-cell">Joined</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-slate-400">No clients found.</td>
                </tr>
              ) : clients.map(c => (
                <tr key={c.id} className="table-row">
                  <td className="px-5 py-3.5">
                    <Link href={`/admin/clients/${c.id}`} className="font-semibold text-slate-900 hover:text-primary-600 block">{c.businessName}</Link>
                    <div className="text-slate-400 text-xs">{c.city}, {c.state} · {c.user.email}</div>
                  </td>
                  <td className="px-4 py-3.5 hidden md:table-cell">
                    <span className="text-xs text-slate-600">{categoryLabel(c.category)}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div>
                      <span className={`badge text-xs ${c.subscription?.plan === 'PROFESSIONAL' ? 'bg-amber-100 text-amber-800' : c.subscription?.plan === 'GROWTH' ? 'bg-primary-100 text-primary-800' : 'bg-slate-100 text-slate-700'}`}>
                        {c.subscription?.plan ?? 'NONE'}
                      </span>
                    </div>
                    <span className={`badge text-xs mt-1 ${statusColor(c.subscription?.status ?? 'NONE')}`}>
                      {c.subscription?.status ?? 'NONE'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">
                    <div>{c._count.leads} leads</div>
                    <div>{c._count.creatives} creatives</div>
                  </td>
                  <td className="px-4 py-3.5 hidden lg:table-cell text-xs text-slate-400">
                    {formatDate(c.user.createdAt)}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col gap-1">
                      <Link href={`/admin/clients/${c.id}/view`}
                        className="text-xs text-amber-600 font-semibold hover:text-amber-700 whitespace-nowrap">
                        Dashboard ↗
                      </Link>
                      <Link href={`/admin/clients/${c.id}`}
                        className="text-xs text-primary-600 font-semibold hover:text-primary-700">
                        Manage →
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
