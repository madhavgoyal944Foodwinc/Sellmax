import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { formatDate, formatDateTime, formatINR, categoryLabel, timeAgo, getSubdomainUrl } from '@/lib/utils';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Globe, Mail, Phone, MapPin, Calendar, Layers, Image, TrendingUp, Users, FileText, Eye } from 'lucide-react';
import AdminClientActions from './actions';
import WebsiteActions from './WebsiteActions';
import EditClientButton from './EditClientButton';
import ClientNotes from './ClientNotes';

export default async function AdminClientDetailPage({ params }: { params: { id: string } }) {
  await requireAdmin();

  const client = await db.client.findUnique({
    where: { id: params.id },
    include: {
      user:         true,
      subscription: true,
      website:      true,
      products:     { orderBy: { sortOrder: 'asc' } },
      creatives:    { orderBy: { createdAt: 'desc' }, take: 12 },
      leads:        { orderBy: { createdAt: 'desc' }, take: 10 },
      campaigns:    { orderBy: { createdAt: 'desc' } },
      payments:     { orderBy: { createdAt: 'desc' }, take: 5 },
    },
  });

  if (!client) notFound();

  const leads  = client.leads;
  const newLeads = leads.filter(l => l.status === 'NEW').length;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center gap-4">
        <Link href="/admin/clients" className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900 font-display">{client.businessName}</h1>
          <p className="text-slate-500 text-sm">{categoryLabel(client.category)} · {client.city}, {client.state}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/admin/clients/${client.id}/website`}
            className="flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            <Globe size={15} /> Edit Website
          </Link>
          <Link
            href={`/admin/clients/${client.id}/view`}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            <Eye size={15} /> Open Dashboard
          </Link>
          <EditClientButton client={{
            id: client.id, businessName: client.businessName,
            phone: client.phone, city: client.city, state: client.state,
            description: client.description, usp: client.usp,
            targetAudience: client.targetAudience,
          }} />
          <AdminClientActions clientId={client.id} currentPlan={client.subscription?.plan ?? 'STARTER'} currentStatus={client.subscription?.status ?? 'TRIAL'} />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="space-y-4">
          {/* Account details */}
          <div className="card p-5 space-y-3">
            <h2 className="font-bold text-slate-900 text-sm">Account Details</h2>
            <div className="space-y-2 text-sm">
              <div className="flex gap-2 text-slate-600"><Mail size={14} className="flex-shrink-0 mt-0.5 text-slate-400" />{client.user.email}</div>
              {client.phone && <div className="flex gap-2 text-slate-600"><Phone size={14} className="flex-shrink-0 mt-0.5 text-slate-400" />{client.phone}</div>}
              {client.city && <div className="flex gap-2 text-slate-600"><MapPin size={14} className="flex-shrink-0 mt-0.5 text-slate-400" />{client.city}, {client.state}</div>}
              <div className="flex gap-2 text-slate-600"><Calendar size={14} className="flex-shrink-0 mt-0.5 text-slate-400" />Joined {formatDate(client.user.createdAt)}</div>
              {client.user.lastLoginAt && <div className="text-slate-400 text-xs pl-5">Last login {timeAgo(client.user.lastLoginAt)}</div>}
            </div>
          </div>

          {/* Subscription */}
          <div className="card p-5 space-y-3">
            <h2 className="font-bold text-slate-900 text-sm">Subscription</h2>
            {client.subscription ? (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Plan</span>
                  <span className={`badge text-xs ${client.subscription.plan === 'PROFESSIONAL' ? 'bg-amber-100 text-amber-800' : client.subscription.plan === 'GROWTH' ? 'bg-primary-100 text-primary-800' : 'bg-slate-100 text-slate-700'}`}>
                    {client.subscription.plan}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <span className={`badge text-xs ${client.subscription.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : client.subscription.status === 'TRIAL' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                    {client.subscription.status}
                  </span>
                </div>
                {client.subscription.currentPeriodEnd && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Renews</span>
                    <span className="text-slate-700">{formatDate(client.subscription.currentPeriodEnd)}</span>
                  </div>
                )}
                {client.subscription.cashfreeSubscriptionId && (
                  <div className="text-xs text-slate-400 pt-1 break-all">{client.subscription.cashfreeSubscriptionId}</div>
                )}
              </div>
            ) : <p className="text-slate-400 text-sm">No subscription</p>}
          </div>

          {/* Website */}
          <div className="card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900 text-sm">Website</h2>
              {client.website?.subdomain && (
                <a href={getSubdomainUrl(client.website.subdomain)} target="_blank" rel="noopener" className="text-xs text-primary-600 font-semibold">
                  View ↗
                </a>
              )}
            </div>
            {client.website ? (
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Subdomain</span>
                  <span className="text-slate-700 font-mono text-xs">{client.website.subdomain}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <span className={`badge text-xs ${client.website.status === 'PUBLISHED' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                    {client.website.status}
                  </span>
                </div>
                {client.website.customDomain && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Custom Domain</span>
                    <span className="text-slate-700 text-xs">{client.website.customDomain}</span>
                  </div>
                )}
              </div>
            ) : <p className="text-slate-400 text-sm">No website yet</p>}

            {/* Publish / Unpublish control */}
            {client.website && (
              <WebsiteActions
                websiteId={client.website.id}
                currentStatus={client.website.status}
              />
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-4">
          {/* KPIs */}
          <div className="grid grid-cols-3 gap-3">
            <div className="stat-card text-center">
              <Layers size={18} className="mx-auto text-primary-500 mb-1" />
              <div className="text-2xl font-black text-slate-900 font-display">{client.creatives.length}</div>
              <div className="text-xs text-slate-500">Creatives</div>
            </div>
            <div className="stat-card text-center">
              <Users size={18} className="mx-auto text-green-500 mb-1" />
              <div className="text-2xl font-black text-slate-900 font-display">{leads.length}</div>
              <div className="text-xs text-slate-500">Total Leads</div>
              <div className="text-xs text-primary-600 font-semibold mt-0.5">{newLeads} new</div>
            </div>
            <div className="stat-card text-center">
              <TrendingUp size={18} className="mx-auto text-amber-500 mb-1" />
              <div className="text-2xl font-black text-slate-900 font-display">{client.campaigns.length}</div>
              <div className="text-xs text-slate-500">Campaigns</div>
            </div>
          </div>

          {/* Brand profile */}
          <div className="card p-5 space-y-3">
            <h2 className="font-bold text-slate-900 text-sm">Brand Profile (AI Context)</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                { label: 'Description',      val: client.description },
                { label: 'Target Audience',  val: client.targetAudience },
                { label: 'USP',              val: client.usp },
                { label: 'Competitors',      val: client.competitors },
              ].map(({ label, val }) => val ? (
                <div key={label}>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{label}</div>
                  <div className="text-slate-700 text-xs">{val}</div>
                </div>
              ) : null)}
            </div>
          </div>

          {/* Recent leads */}
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-bold text-slate-900 text-sm">Recent Leads</h2>
            </div>
            {leads.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-sm">No leads yet</div>
            ) : (
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="text-left px-4 py-2 text-slate-500 uppercase font-bold">Name</th>
                    <th className="text-left px-4 py-2 text-slate-500 uppercase font-bold hidden sm:table-cell">Source</th>
                    <th className="text-left px-4 py-2 text-slate-500 uppercase font-bold">Status</th>
                    <th className="text-left px-4 py-2 text-slate-500 uppercase font-bold hidden sm:table-cell">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map(l => (
                    <tr key={l.id} className="table-row">
                      <td className="px-4 py-2.5">
                        <div className="font-semibold text-slate-900">{l.name ?? 'Anonymous'}</div>
                        {l.phone && <div className="text-slate-400">{l.phone}</div>}
                      </td>
                      <td className="px-4 py-2.5 hidden sm:table-cell text-slate-500">{l.source}</td>
                      <td className="px-4 py-2.5">
                        <span className={`badge ${l.status === 'CONVERTED' ? 'bg-green-100 text-green-800' : l.status === 'NEW' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-600'}`}>
                          {l.status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 hidden sm:table-cell text-slate-400">{timeAgo(l.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Internal notes */}
          <div className="card p-5 space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <FileText size={15} className="text-slate-500 flex-shrink-0" />
              <h2 className="font-bold text-slate-900 text-sm">Internal Notes</h2>
              <span className="text-xs text-slate-400 ml-1">(only visible to admin)</span>
            </div>
            <ClientNotes clientId={client.id} initialNotes={client.notes ?? null} />
          </div>

          {/* Recent payments */}
          {client.payments.length > 0 && (
            <div className="card overflow-hidden">
              <div className="p-4 border-b border-slate-100">
                <h2 className="font-bold text-slate-900 text-sm">Payment History</h2>
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="text-left px-4 py-2 text-slate-500 uppercase font-bold">Amount</th>
                    <th className="text-left px-4 py-2 text-slate-500 uppercase font-bold">Status</th>
                    <th className="text-left px-4 py-2 text-slate-500 uppercase font-bold">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {client.payments.map(p => (
                    <tr key={p.id} className="table-row">
                      <td className="px-4 py-2.5 font-bold text-slate-900">{formatINR(p.amount)}</td>
                      <td className="px-4 py-2.5">
                        <span className={`badge ${p.status === 'CAPTURED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{p.status}</span>
                      </td>
                      <td className="px-4 py-2.5 text-slate-500">{formatDateTime(p.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
