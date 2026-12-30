'use client';
import { useEffect, useState } from 'react';
import { Megaphone, TrendingUp, Eye, Users, IndianRupee, Loader2, PauseCircle, PlayCircle, ChevronDown, CheckCircle2, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

type Campaign = {
  id: string;
  name: string;
  objective: string;
  status: string;
  dailyBudget: number;
  impressions: number;
  clicks: number;
  leads: number;
  spend: number;
  startDate: string | null;
  endDate: string | null;
  targeting: any;
};

const OBJ_LABEL: Record<string, string> = {
  AWARENESS: 'Brand Awareness', TRAFFIC: 'Website Traffic',
  LEADS: 'Lead Generation', SALES: 'Sales', ENGAGEMENT: 'Engagement',
};

const STATUS_COLOR: Record<string, string> = {
  ACTIVE:   'bg-green-100 text-green-800',
  PAUSED:   'bg-amber-100 text-amber-800',
  PENDING:  'bg-blue-100 text-blue-800',
  COMPLETED:'bg-slate-100 text-slate-700',
  DRAFT:    'bg-slate-100 text-slate-500',
  REJECTED: 'bg-red-100 text-red-800',
};

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [approving, setApproving] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/campaigns').then(r => r.json()).then(d => {
      setCampaigns(d.campaigns ?? []);
      setLoading(false);
    }).catch(() => { toast.error('Failed to load campaigns'); setLoading(false); });
  }, []);

  async function approveCampaign(id: string) {
    setApproving(id);
    try {
      const res = await fetch(`/api/campaigns/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ACTIVE' }),
      });
      if (!res.ok) throw new Error();
      setCampaigns(cs => cs.map(c => c.id === id ? { ...c, status: 'ACTIVE' } : c));
      toast.success('Campaign approved! Our team will launch it shortly.');
    } catch {
      toast.error('Could not approve campaign.');
    } finally {
      setApproving(null);
    }
  }

  async function toggleStatus(id: string, currentStatus: string) {
    const nextStatus = currentStatus === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    const res = await fetch(`/api/campaigns/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setCampaigns(cs => cs.map(c => c.id === id ? { ...c, status: nextStatus } : c));
      toast.success(`Campaign ${nextStatus === 'ACTIVE' ? 'resumed' : 'paused'}`);
    } else {
      toast.error('Failed to update campaign');
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={32} className="animate-spin text-primary-600" />
      </div>
    );
  }

  const totals = campaigns.reduce(
    (acc, c) => ({
      impressions: acc.impressions + (c.impressions ?? 0),
      clicks:      acc.clicks      + (c.clicks      ?? 0),
      leads:       acc.leads       + (c.leads        ?? 0),
      spend:       acc.spend       + (c.spend        ?? 0),
    }),
    { impressions: 0, clicks: 0, leads: 0, spend: 0 },
  );

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Campaigns</h1>
          <p className="text-slate-500 text-sm">View your Meta ad campaigns and performance.</p>
        </div>
      </div>

      {/* Totals strip */}
      {campaigns.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Impressions', value: totals.impressions.toLocaleString('en-IN'), icon: Eye, color: 'text-blue-600 bg-blue-50' },
            { label: 'Total Clicks',      value: totals.clicks.toLocaleString('en-IN'),      icon: TrendingUp, color: 'text-primary-600 bg-primary-50' },
            { label: 'Leads Generated',   value: totals.leads.toString(),                   icon: Users, color: 'text-green-600 bg-green-50' },
            { label: 'Total Spend',       value: `₹${(totals.spend/100).toLocaleString('en-IN')}`, icon: IndianRupee, color: 'text-amber-600 bg-amber-50' },
          ].map(item => (
            <div key={item.label} className="stat-card">
              <div className={`p-2 rounded-xl w-fit mb-3 ${item.color}`}>
                <item.icon size={18} />
              </div>
              <div className="text-2xl font-black text-slate-900 font-display">{item.value}</div>
              <div className="text-slate-500 text-xs mt-0.5">{item.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Pending approval banner */}
      {campaigns.some(c => c.status === 'PENDING_APPROVAL') && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <div className="p-1.5 bg-amber-100 rounded-lg flex-shrink-0">
            <MessageSquare size={16} className="text-amber-700" />
          </div>
          <div>
            <div className="font-bold text-amber-800 text-sm">
              {campaigns.filter(c => c.status === 'PENDING_APPROVAL').length} campaign{campaigns.filter(c => c.status === 'PENDING_APPROVAL').length > 1 ? 's' : ''} waiting for your approval
            </div>
            <p className="text-amber-700 text-xs mt-0.5">Review the details below and click Approve to launch. Contact your manager via WhatsApp if you need changes.</p>
          </div>
        </div>
      )}

      {campaigns.length === 0 ? (
        <div className="card p-12 text-center">
          <Megaphone size={36} className="mx-auto text-slate-300 mb-3" />
          <div className="font-bold text-slate-700">No campaigns yet</div>
          <p className="text-slate-400 text-sm mt-1 max-w-xs mx-auto">
            Your GrowthMark team will create Meta ad campaigns for you based on your plan. They'll appear here once live.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {campaigns.map(c => {
            const ctr = c.impressions > 0 ? ((c.clicks / c.impressions) * 100).toFixed(2) : '0.00';
            const cpl = c.leads > 0 ? Math.round(c.spend / 100 / c.leads) : 0;
            const isExpanded = expanded === c.id;
            return (
              <div key={c.id} className="card overflow-hidden">
                <div
                  className="flex items-center gap-4 p-5 cursor-pointer hover:bg-slate-50 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : c.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900 text-sm">{c.name}</span>
                      <span className={`badge text-xs ${STATUS_COLOR[c.status] ?? 'bg-slate-100 text-slate-700'}`}>{c.status}</span>
                      <span className="badge text-xs bg-slate-100 text-slate-600">{OBJ_LABEL[c.objective] ?? c.objective}</span>
                    </div>
                    <div className="flex gap-4 mt-2 text-xs text-slate-500">
                      <span><b className="text-slate-700">{c.impressions.toLocaleString('en-IN')}</b> impr.</span>
                      <span><b className="text-slate-700">{c.clicks.toLocaleString('en-IN')}</b> clicks</span>
                      <span><b className="text-green-700">{c.leads}</b> leads</span>
                      <span><b className="text-slate-700">₹{(c.spend/100).toLocaleString('en-IN')}</b> spent</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {c.status === 'PENDING_APPROVAL' && (
                      <button
                        onClick={e => { e.stopPropagation(); approveCampaign(c.id); }}
                        disabled={approving === c.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
                      >
                        {approving === c.id
                          ? <Loader2 size={12} className="animate-spin" />
                          : <CheckCircle2 size={12} />}
                        Approve
                      </button>
                    )}
                    {(c.status === 'ACTIVE' || c.status === 'PAUSED') && (
                      <button
                        onClick={e => { e.stopPropagation(); toggleStatus(c.id, c.status); }}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
                        title={c.status === 'ACTIVE' ? 'Pause' : 'Resume'}
                      >
                        {c.status === 'ACTIVE'
                          ? <PauseCircle size={18} className="text-amber-500" />
                          : <PlayCircle size={18} className="text-green-500" />}
                      </button>
                    )}
                    <span className="text-xs text-slate-400">
                      ₹{(c.dailyBudget / 100).toLocaleString('en-IN')}/day
                    </span>
                    <ChevronDown size={16} className={`text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 p-5 bg-slate-50 grid sm:grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-slate-500 text-xs mb-1">Click-Through Rate</div>
                      <div className="font-bold text-slate-900">{ctr}%</div>
                    </div>
                    <div>
                      <div className="text-slate-500 text-xs mb-1">Cost Per Lead</div>
                      <div className="font-bold text-slate-900">{cpl > 0 ? `₹${cpl}` : '—'}</div>
                    </div>
                    <div>
                      <div className="text-slate-500 text-xs mb-1">Daily Budget</div>
                      <div className="font-bold text-slate-900">₹{(c.dailyBudget / 100).toLocaleString('en-IN')}</div>
                    </div>
                    {c.startDate && (
                      <div>
                        <div className="text-slate-500 text-xs mb-1">Start Date</div>
                        <div className="font-bold text-slate-900">{new Date(c.startDate).toLocaleDateString('en-IN')}</div>
                      </div>
                    )}
                    {c.endDate && (
                      <div>
                        <div className="text-slate-500 text-xs mb-1">End Date</div>
                        <div className="font-bold text-slate-900">{new Date(c.endDate).toLocaleDateString('en-IN')}</div>
                      </div>
                    )}
                    {c.targeting?.location && (
                      <div>
                        <div className="text-slate-500 text-xs mb-1">Location Targeting</div>
                        <div className="font-bold text-slate-900">{c.targeting.location}</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Info box */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
        <b>How campaigns work:</b> Your GrowthMark team creates, optimises, and monitors all Meta ad campaigns for you.
        You can pause campaigns anytime from this page. For budget changes or new campaigns, contact your account manager via WhatsApp.
      </div>
    </div>
  );
}
