'use client';
import { useEffect, useState } from 'react';
import { Loader2, TrendingUp, Users, IndianRupee, BarChart3, Globe, CalendarDays } from 'lucide-react';

type AnalyticsData = {
  mrr: number;
  totalClients: number;
  activeClients: number;
  totalLeads: number;
  totalBookings: number;
  totalCreatives: number;
  websiteVisitsThisMonth: number;
  planDist: Record<string, number>;
  statusDist: Record<string, number>;
  monthlyLabels: string[];
  newClientsByMonth: number[];
  revenueByMonth: number[];
  topLeadsClients: Array<{ clientId: string; businessName: string; leads: number }>;
};

const PLAN_COLORS: Record<string, string> = {
  STARTER:      'bg-slate-400',
  GROWTH:       'bg-primary-500',
  PROFESSIONAL: 'bg-amber-500',
};
const STATUS_COLORS: Record<string, string> = {
  ACTIVE:    'bg-green-500',
  TRIAL:     'bg-amber-400',
  CANCELLED: 'bg-red-400',
  EXPIRED:   'bg-slate-300',
  PAST_DUE:  'bg-orange-400',
};

function MiniBarChart({ values, labels, color = 'bg-primary-500' }: {
  values: number[]; labels: string[]; color?: string;
}) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex items-end gap-1.5 h-24">
      {values.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div
            className={`w-full rounded-t-sm ${color} transition-all`}
            style={{ height: `${(v / max) * 80}px`, minHeight: v > 0 ? '3px' : '0' }}
          />
          <div className="text-xs text-slate-400 whitespace-nowrap" style={{ fontSize: '9px' }}>
            {labels[i]}
          </div>
        </div>
      ))}
    </div>
  );
}

function PieBar({ items }: { items: Array<{ label: string; value: number; color: string }> }) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  return (
    <div className="space-y-2">
      {items.filter(i => i.value > 0).map(item => (
        <div key={item.label} className="flex items-center gap-3">
          <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${item.color}`} />
          <div className="text-xs text-slate-600 flex-1">{item.label}</div>
          <div className="text-xs font-bold text-slate-900">{item.value}</div>
          <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${item.color}`}
              style={{ width: `${(item.value / total) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [data,    setData]    = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={28} className="animate-spin text-primary-600" />
      </div>
    );
  }

  if (!data) return <div className="text-slate-500 py-16 text-center">Failed to load analytics.</div>;

  const mrrRupees = data.mrr / 100;
  const arrRupees = mrrRupees * 12;

  const planItems = Object.entries(data.planDist).map(([plan, count]) => ({
    label: plan, value: count, color: PLAN_COLORS[plan] ?? 'bg-slate-400',
  }));
  const statusItems = Object.entries(data.statusDist).map(([status, count]) => ({
    label: status, value: count, color: STATUS_COLORS[status] ?? 'bg-slate-300',
  }));

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 font-display">Platform Analytics</h1>
        <p className="text-slate-500 text-sm mt-0.5">Revenue, growth, and engagement metrics across all clients.</p>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: IndianRupee, label: 'MRR',
            value: `₹${mrrRupees.toLocaleString('en-IN')}`,
            sub: `ARR ₹${(arrRupees / 100000).toFixed(1)}L`,
            color: 'text-green-600', bg: 'bg-green-50',
          },
          {
            icon: Users, label: 'Active Clients',
            value: data.activeClients,
            sub: `${data.totalClients} total`,
            color: 'text-primary-600', bg: 'bg-primary-50',
          },
          {
            icon: TrendingUp, label: 'Total Leads',
            value: data.totalLeads.toLocaleString('en-IN'),
            sub: `all time`,
            color: 'text-purple-600', bg: 'bg-purple-50',
          },
          {
            icon: Globe, label: 'Visits This Month',
            value: data.websiteVisitsThisMonth.toLocaleString('en-IN'),
            sub: `${data.totalCreatives} creatives published`,
            color: 'text-amber-600', bg: 'bg-amber-50',
          },
        ].map(card => (
          <div key={card.label} className="bg-white border border-slate-200 rounded-2xl p-5">
            <div className={`w-9 h-9 ${card.bg} rounded-xl flex items-center justify-center mb-3`}>
              <card.icon size={18} className={card.color} />
            </div>
            <div className="text-2xl font-black text-slate-900 font-display">{card.value}</div>
            <div className="text-xs text-slate-500 mt-0.5 font-semibold uppercase tracking-wide">{card.label}</div>
            <div className="text-xs text-slate-400 mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* New clients by month */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <CalendarDays size={16} className="text-slate-500" />
            <h2 className="font-bold text-slate-900 text-sm">New Clients (6 months)</h2>
          </div>
          <MiniBarChart
            values={data.newClientsByMonth}
            labels={data.monthlyLabels}
            color="bg-primary-500"
          />
        </div>

        {/* Revenue by month */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <IndianRupee size={16} className="text-slate-500" />
            <h2 className="font-bold text-slate-900 text-sm">Revenue Collected (6 months)</h2>
          </div>
          <MiniBarChart
            values={data.revenueByMonth.map(v => v / 100)}
            labels={data.monthlyLabels}
            color="bg-green-500"
          />
        </div>
      </div>

      {/* Distribution + top clients row */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Plan distribution */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h2 className="font-bold text-slate-900 text-sm mb-4">Plan Distribution</h2>
          <PieBar items={planItems} />
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-400 text-center">
            {data.totalClients} clients total
          </div>
        </div>

        {/* Status distribution */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h2 className="font-bold text-slate-900 text-sm mb-4">Subscription Status</h2>
          <PieBar items={statusItems} />
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-400 text-center">
            {((data.statusDist.ACTIVE ?? 0) / Math.max(data.totalClients, 1) * 100).toFixed(0)}% active rate
          </div>
        </div>

        {/* Top clients this month by leads */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h2 className="font-bold text-slate-900 text-sm mb-4">Top Clients by Leads (this month)</h2>
          {data.topLeadsClients.length === 0 ? (
            <div className="text-slate-400 text-sm text-center py-6">No leads this month</div>
          ) : (
            <div className="space-y-3">
              {data.topLeadsClients.map((c, i) => (
                <div key={c.clientId} className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black text-white flex-shrink-0
                    ${i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-slate-400' : 'bg-slate-300'}`}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{c.businessName}</div>
                  </div>
                  <div className="text-sm font-bold text-primary-600">{c.leads}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Bookings', value: data.totalBookings.toLocaleString('en-IN') },
          { label: 'Trial Clients', value: data.statusDist.TRIAL ?? 0 },
          { label: 'Cancelled', value: data.statusDist.CANCELLED ?? 0 },
          { label: 'Published Creatives', value: data.totalCreatives.toLocaleString('en-IN') },
        ].map(s => (
          <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-4 text-center">
            <div className="text-xl font-black text-slate-900">{s.value}</div>
            <div className="text-xs text-slate-500 mt-1 font-medium">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
