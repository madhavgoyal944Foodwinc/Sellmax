import { db } from '@/lib/db';
import { formatINRFull } from '@/lib/utils';
import { Users, TrendingUp, CreditCard, Image, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default async function AdminOverviewPage() {
  const now    = new Date();
  const mStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalClients, activeClients, trialClients, cancelledClients,
    totalLeadsThisMonth, pendingCreatives,
    starterCount, growthCount, proCount,
    recentClients,
  ] = await Promise.all([
    db.client.count(),
    db.subscription.count({ where: { status: 'ACTIVE' } }),
    db.subscription.count({ where: { status: 'TRIAL' } }),
    db.subscription.count({ where: { status: 'CANCELLED' } }),
    db.lead.count({ where: { createdAt: { gte: mStart } } }),
    db.creative.count({ where: { status: 'PENDING_APPROVAL' } }),
    db.subscription.count({ where: { plan: 'STARTER', status: 'ACTIVE' } }),
    db.subscription.count({ where: { plan: 'GROWTH', status: 'ACTIVE' } }),
    db.subscription.count({ where: { plan: 'PROFESSIONAL', status: 'ACTIVE' } }),
    db.client.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: {
        user: { select: { email: true } },
        subscription: { select: { plan: true, status: true } },
      },
    }),
  ]);

  const monthlyRevenue = (starterCount * 999 + growthCount * 2999 + proCount * 5999);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 font-display">Platform Overview</h1>
        <p className="text-slate-500 text-sm">Monitor all client activity and platform health.</p>
      </div>

      {pendingCreatives > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle size={20} className="text-amber-600 flex-shrink-0" />
          <span className="text-amber-800 font-semibold text-sm">{pendingCreatives} creative{pendingCreatives > 1 ? 's' : ''} waiting for client approval</span>
          <Link href="/admin/creatives" className="ml-auto text-amber-700 hover:text-amber-900 text-sm font-bold">Review →</Link>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="p-2 bg-blue-50 rounded-xl w-fit mb-3"><Users size={18} className="text-blue-600" /></div>
          <div className="text-3xl font-black text-slate-900 font-display">{totalClients}</div>
          <div className="text-slate-500 text-xs mt-0.5">Total Businesses</div>
          <div className="text-green-600 text-xs font-semibold mt-1">{activeClients} active · {trialClients} trial</div>
        </div>
        <div className="stat-card">
          <div className="p-2 bg-green-50 rounded-xl w-fit mb-3"><CreditCard size={18} className="text-green-600" /></div>
          <div className="text-3xl font-black text-slate-900 font-display">{formatINRFull(monthlyRevenue * 100)}</div>
          <div className="text-slate-500 text-xs mt-0.5">Monthly Subscription Revenue</div>
          <div className="text-slate-400 text-xs mt-1">Excl. ad passthrough</div>
        </div>
        <div className="stat-card">
          <div className="p-2 bg-sky-50 rounded-xl w-fit mb-3"><TrendingUp size={18} className="text-primary-600" /></div>
          <div className="text-3xl font-black text-slate-900 font-display">{totalLeadsThisMonth}</div>
          <div className="text-slate-500 text-xs mt-0.5">Leads Generated This Month</div>
          <div className="text-slate-400 text-xs mt-1">Across all clients</div>
        </div>
        <div className="stat-card">
          <div className="p-2 bg-amber-50 rounded-xl w-fit mb-3"><Image size={18} className="text-amber-600" /></div>
          <div className="text-3xl font-black text-slate-900 font-display">{pendingCreatives}</div>
          <div className="text-slate-500 text-xs mt-0.5">Creatives Pending Approval</div>
          <div className="text-slate-400 text-xs mt-1">Awaiting client review</div>
        </div>
      </div>

      {/* Plan breakdown */}
      <div className="card p-5">
        <h2 className="font-bold text-slate-900 mb-4">Subscription Breakdown</h2>
        <div className="grid grid-cols-3 gap-4">
          {[
            { plan: 'STARTER', count: starterCount, price: 999, color: 'bg-slate-100 text-slate-700' },
            { plan: 'GROWTH', count: growthCount, price: 2999, color: 'bg-primary-50 text-primary-700' },
            { plan: 'PROFESSIONAL', count: proCount, price: 5999, color: 'bg-amber-50 text-amber-700' },
          ].map(p => (
            <div key={p.plan} className={`rounded-xl p-4 ${p.color}`}>
              <div className="font-bold text-sm">{p.plan}</div>
              <div className="text-3xl font-black font-display mt-1">{p.count}</div>
              <div className="text-xs mt-1 opacity-70">×₹{p.price} = ₹{(p.count * p.price).toLocaleString('en-IN')}/mo</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent clients */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="font-bold text-slate-900">Recent Businesses</h2>
          <Link href="/admin/clients" className="text-xs text-primary-600 font-semibold">View all →</Link>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="text-left px-5 py-3 text-xs font-bold text-slate-500 uppercase">Business</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase hidden md:table-cell">Email</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Plan</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody>
            {recentClients.map(c => (
              <tr key={c.id} className="table-row">
                <td className="px-5 py-3">
                  <Link href={`/admin/clients/${c.id}`} className="font-semibold text-slate-900 hover:text-primary-600">{c.businessName}</Link>
                  <div className="text-slate-400 text-xs">{c.city}</div>
                </td>
                <td className="px-4 py-3 text-slate-500 text-xs hidden md:table-cell">{c.user.email}</td>
                <td className="px-4 py-3">
                  <span className={`badge text-xs ${c.subscription?.plan === 'PROFESSIONAL' ? 'bg-amber-100 text-amber-800' : c.subscription?.plan === 'GROWTH' ? 'bg-primary-100 text-primary-800' : 'bg-slate-100 text-slate-700'}`}>
                    {c.subscription?.plan ?? 'NO PLAN'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`badge text-xs ${c.subscription?.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : c.subscription?.status === 'TRIAL' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                    {c.subscription?.status ?? 'NONE'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
