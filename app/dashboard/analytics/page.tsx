'use client';
import { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, Users, Globe, Target, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

type AnalyticsData = {
  monthlyData: Array<{ month: string; leads: number; visits: number; spend: number }>;
  sourceBreakdown: Record<string, number>;
  statusFunnel: Record<string, number>;
  campaigns: Array<{ name: string; impressions: number; clicks: number; leads: number; spend: number }>;
  totals: { leads: number; visits: number; converted: number };
};

const COLORS = ['#0EA5E9', '#2563EB', '#059669', '#F59E0B', '#EF4444', '#0EA5E9'];
const SOURCE_LABELS: Record<string, string> = {
  WEBSITE: 'Website', META_ADS: 'Meta Ads', GOOGLE_ADS: 'Google Ads',
  WHATSAPP: 'WhatsApp', MANUAL: 'Manual', REFERRAL: 'Referral',
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [months, setMonths] = useState(3);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics?months=${months}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => { toast.error('Failed to load analytics'); setLoading(false); });
  }, [months]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={32} className="animate-spin text-primary-600" />
      </div>
    );
  }

  if (!data) return null;

  const sourceData = Object.entries(data.sourceBreakdown).map(([k, v]) => ({
    name: SOURCE_LABELS[k] ?? k, value: v,
  }));

  const convRate = data.totals.leads > 0
    ? Math.round((data.totals.converted / data.totals.leads) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="text-slate-500 text-sm">Track your digital marketing performance.</p>
        </div>
        <div className="flex gap-2">
          {[1, 3, 6].map(m => (
            <button key={m} onClick={() => setMonths(m)}
              className={`px-3 py-1.5 text-sm font-semibold rounded-lg transition-all
                ${months === m ? 'bg-primary-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-primary-300'}`}>
              {m}M
            </button>
          ))}
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-3 gap-4">
        <div className="stat-card text-center">
          <div className="text-3xl font-black text-slate-900 font-display">{data.totals.visits.toLocaleString('en-IN')}</div>
          <div className="text-slate-500 text-xs mt-1 flex items-center justify-center gap-1"><Globe size={12} />Website Visits</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-3xl font-black text-primary-600 font-display">{data.totals.leads}</div>
          <div className="text-slate-500 text-xs mt-1 flex items-center justify-center gap-1"><Users size={12} />Total Leads</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-3xl font-black text-green-600 font-display">{convRate}%</div>
          <div className="text-slate-500 text-xs mt-1 flex items-center justify-center gap-1"><Target size={12} />Conversion Rate</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Leads over time */}
        <div className="lg:col-span-2 card p-5">
          <h2 className="font-bold text-slate-900 mb-4">Leads Over Time</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data.monthlyData}>
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="leads" stroke="#0EA5E9" strokeWidth={2.5} dot={{ r: 4 }} name="Leads" />
              <Line type="monotone" dataKey="visits" stroke="#2563EB" strokeWidth={2} dot={{ r: 3 }} name="Visits" strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Lead sources */}
        <div className="card p-5">
          <h2 className="font-bold text-slate-900 mb-4">Lead Sources</h2>
          {sourceData.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">No data yet</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={sourceData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value">
                    {sourceData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {sourceData.map((s, i) => (
                  <div key={s.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-slate-600">{s.name}</span>
                    </div>
                    <span className="font-semibold text-slate-900">{s.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Campaign table */}
      {data.campaigns.length > 0 && (
        <div className="card overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="font-bold text-slate-900">Campaign Performance</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left px-5 py-3 text-xs font-bold text-slate-500 uppercase">Campaign</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Impressions</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Clicks</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Leads</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Spend</th>
              </tr>
            </thead>
            <tbody>
              {data.campaigns.map((c, i) => (
                <tr key={i} className="table-row">
                  <td className="px-5 py-3 font-semibold text-slate-900">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.impressions.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-slate-600">{c.clicks.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 font-semibold text-primary-600">{c.leads}</td>
                  <td className="px-4 py-3 text-slate-600">₹{(c.spend / 100).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
