import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { formatDate, categoryLabel, timeAgo, getSubdomainUrl } from '@/lib/utils';
import Link from 'next/link';
import { Globe, ExternalLink, Search, Plus } from 'lucide-react';
import WebsiteActions from '../clients/[id]/WebsiteActions';

export default async function AdminWebsitesPage({
  searchParams,
}: {
  searchParams: { status?: string; q?: string };
}) {
  await requireAdmin();

  const statusFilter = searchParams.status ?? 'ALL';
  const q = searchParams.q?.trim() ?? '';

  const websites = await db.clientWebsite.findMany({
    where: {
      ...(statusFilter !== 'ALL' && { status: statusFilter as any }),
      ...(q && {
        client: {
          businessName: { contains: q, mode: 'insensitive' },
        },
      }),
    },
    include: {
      client: {
        select: {
          id: true,
          businessName: true,
          category: true,
          city: true,
          state: true,
          logoUrl: true,
          phone: true,
          createdAt: true,
        },
      },
    },
    orderBy: { updatedAt: 'desc' },
    take: 100,
  });

  const counts = {
    ALL:       await db.clientWebsite.count(),
    PUBLISHED: await db.clientWebsite.count({ where: { status: 'PUBLISHED' } }),
    DRAFT:     await db.clientWebsite.count({ where: { status: 'DRAFT' } }),
  };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Website Pipeline</h1>
          <p className="text-slate-500 text-sm">Manage and publish client websites.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="badge bg-green-100 text-green-800 text-sm">{counts.PUBLISHED} Live</span>
          <span className="badge bg-amber-100 text-amber-800 text-sm">{counts.DRAFT} Draft</span>
          <Link href="/admin/websites/new" className="btn-primary text-sm gap-2">
            <Plus size={15} /> Create Website
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <form className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search by business name…"
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent"
          />
          {statusFilter !== 'ALL' && <input type="hidden" name="status" value={statusFilter} />}
        </form>
        <div className="flex items-center gap-2">
          {(['ALL', 'PUBLISHED', 'DRAFT'] as const).map(s => (
            <Link
              key={s}
              href={`/admin/websites?status=${s}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors
                ${statusFilter === s
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {s === 'ALL' ? `All (${counts.ALL})` : s === 'PUBLISHED' ? `Live (${counts.PUBLISHED})` : `Draft (${counts.DRAFT})`}
            </Link>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {websites.length === 0 ? (
          <div className="py-16 text-center">
            <Globe size={36} className="mx-auto text-slate-200 mb-3" />
            <p className="text-slate-400 text-sm">No websites found</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left px-5 py-3 text-slate-500 font-bold uppercase text-xs tracking-wide">Business</th>
                <th className="text-left px-5 py-3 text-slate-500 font-bold uppercase text-xs tracking-wide hidden md:table-cell">URL</th>
                <th className="text-left px-5 py-3 text-slate-500 font-bold uppercase text-xs tracking-wide hidden lg:table-cell">Updated</th>
                <th className="text-left px-5 py-3 text-slate-500 font-bold uppercase text-xs tracking-wide">Status</th>
                <th className="text-left px-5 py-3 text-slate-500 font-bold uppercase text-xs tracking-wide">Action</th>
              </tr>
            </thead>
            <tbody>
              {websites.map(w => {
                const siteUrl = getSubdomainUrl(w.subdomain);
                return (
                  <tr key={w.id} className="table-row border-b border-slate-50 last:border-0">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {w.client.logoUrl ? (
                          <img src={w.client.logoUrl} alt="" className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-primary-100 text-primary-700 font-bold text-sm flex items-center justify-center flex-shrink-0">
                            {w.client.businessName.charAt(0)}
                          </div>
                        )}
                        <div>
                          <Link href={`/admin/clients/${w.client.id}`} className="font-semibold text-slate-900 hover:text-primary-600 transition-colors">
                            {w.client.businessName}
                          </Link>
                          <div className="text-xs text-slate-400 mt-0.5">{categoryLabel(w.client.category)} · {w.client.city}, {w.client.state}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <a href={siteUrl} target="_blank" rel="noopener" className="flex items-center gap-1.5 text-primary-600 hover:text-primary-700 font-mono text-xs">
                        {siteUrl.replace(/^https?:\/\//, '')}
                        <ExternalLink size={11} />
                      </a>
                      {w.customDomain && (
                        <div className="text-xs text-slate-400 mt-0.5">↳ {w.customDomain}</div>
                      )}
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <div className="text-xs text-slate-500">{timeAgo(w.updatedAt)}</div>
                      <div className="text-xs text-slate-400">{formatDate(w.updatedAt)}</div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`badge text-xs ${w.status === 'PUBLISHED' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                        {w.status === 'PUBLISHED' ? '● Live' : '○ Draft'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <WebsiteActions websiteId={w.id} currentStatus={w.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
