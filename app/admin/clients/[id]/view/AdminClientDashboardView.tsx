'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Globe, Users, Image, Megaphone, TrendingUp, TrendingDown,
  Eye, Phone, Mail, MapPin, Calendar, CheckCircle, XCircle, Clock,
  BarChart2, Package, FileText, ExternalLink,
} from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────

type TabId = 'overview' | 'leads' | 'campaigns' | 'creatives' | 'website';

interface Lead {
  id: string; name: string | null; phone: string | null;
  email: string | null; message: string | null;
  source: string; status: string; createdAt: Date;
}

interface Campaign {
  id: string; name: string; status: string; platform: string[];
  dailyBudget: number; totalBudget: number | null;
  spend: number; leads: number;
  clicks: number; impressions: number;
  startDate: Date | null; endDate: Date | null;
}

interface Creative {
  id: string; title: string; type: string; status: string;
  platform: string[]; thumbnailUrl: string | null;
  month: number; year: number; isAiGenerated: boolean; createdAt: Date;
}

interface Product {
  id: string; name: string; description: string | null;
  price: any; category: string | null;
}

interface Website {
  id: string; subdomain: string; customDomain: string | null;
  status: string; publishedAt: Date | null;
}

interface Subscription {
  plan: string; status: string;
  currentPeriodEnd: Date | null;
  creativesPerMonth: number; videosPerMonth: number;
  hasMetaAds: boolean; hasLeadDashboard: boolean;
}

export interface AdminClientDashboardData {
  client: {
    id: string; businessName: string; businessSlug: string; category: string;
    phone: string | null; city: string | null; state: string | null;
    description: string | null; targetAudience: string | null; usp: string | null;
    website: Website | null;
    subscription: Subscription | null;
    user: { email: string; name: string; createdAt: Date; lastLoginAt: Date | null };
  };
  leads: Lead[];
  campaigns: Campaign[];
  creatives: Creative[];
  products: Product[];
  // KPI stats
  totalLeadsThisMonth: number;
  newLeadsCount: number;
  leadsTrend: number;
  pendingCreatives: number;
  creativesThisMonth: number;
  activeCampaigns: number;
  websiteVisitsThisMonth: number;
  visitsTrend: number;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function timeAgo(date: Date) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function formatINR(amount: number | null) {
  if (!amount) return '₹0';
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    NEW: 'bg-blue-100 text-blue-800',
    CONTACTED: 'bg-purple-100 text-purple-800',
    QUALIFIED: 'bg-amber-100 text-amber-800',
    CONVERTED: 'bg-green-100 text-green-800',
    LOST: 'bg-slate-100 text-slate-500',
    ACTIVE: 'bg-green-100 text-green-800',
    PAUSED: 'bg-amber-100 text-amber-800',
    COMPLETED: 'bg-slate-100 text-slate-600',
    PENDING_APPROVAL: 'bg-amber-100 text-amber-800',
    APPROVED: 'bg-green-100 text-green-800',
    PUBLISHED: 'bg-green-100 text-green-800',
    DRAFT: 'bg-slate-100 text-slate-500',
  };
  return map[status] ?? 'bg-slate-100 text-slate-600';
}

// ── Component ─────────────────────────────────────────────────────────────────

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'overview',   label: 'Overview',   icon: <BarChart2 size={15} /> },
  { id: 'leads',      label: 'Leads',      icon: <Users size={15} /> },
  { id: 'campaigns',  label: 'Campaigns',  icon: <Megaphone size={15} /> },
  { id: 'creatives',  label: 'Creatives',  icon: <Image size={15} /> },
  { id: 'website',    label: 'Website',    icon: <Globe size={15} /> },
];

export default function AdminClientDashboardView({ data }: { data: AdminClientDashboardData }) {
  const [tab, setTab] = useState<TabId>('overview');
  const { client, leads, campaigns, creatives, products } = data;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Admin banner */}
      <div className="bg-amber-500 text-white px-4 py-2.5 flex items-center justify-between gap-4 sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Eye size={16} />
          Admin View: {client.businessName}
        </div>
        <Link
          href={`/admin/clients/${client.id}`}
          className="flex items-center gap-1.5 text-xs font-bold bg-white/20 hover:bg-white/30 px-3 py-1 rounded-lg transition-colors"
        >
          <ArrowLeft size={13} /> Back to Admin
        </Link>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
        {/* Business header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 font-display">{client.businessName}</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              {client.category.replace(/_/g, ' ')} ·{' '}
              {client.city}, {client.state} ·{' '}
              <span className="text-slate-400">{client.user.email}</span>
            </p>
          </div>
          {client.website?.subdomain && (
            <a
              href={`/sites/${client.website.subdomain}`}
              target="_blank"
              rel="noopener"
              className="flex items-center gap-2 text-sm font-semibold text-primary-600 border border-primary-200 px-4 py-2 rounded-xl hover:bg-primary-50 transition-colors"
            >
              <Globe size={15} /> Visit Website <ExternalLink size={13} />
            </a>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1 overflow-x-auto">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap
                ${tab === t.id
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {t.icon}
              {t.label}
              {t.id === 'leads' && data.newLeadsCount > 0 && (
                <span className={`ml-1 text-xs font-bold px-1.5 py-0.5 rounded-full
                  ${tab === 'leads' ? 'bg-white/30 text-white' : 'bg-primary-100 text-primary-700'}`}>
                  {data.newLeadsCount}
                </span>
              )}
              {t.id === 'creatives' && data.pendingCreatives > 0 && (
                <span className={`ml-1 text-xs font-bold px-1.5 py-0.5 rounded-full
                  ${tab === 'creatives' ? 'bg-white/30 text-white' : 'bg-amber-100 text-amber-700'}`}>
                  {data.pendingCreatives}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Overview Tab ──────────────────────────────────────────────────── */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {/* KPI cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard
                icon={<Globe size={18} className="text-blue-600" />}
                iconBg="bg-blue-50"
                value={data.websiteVisitsThisMonth.toLocaleString('en-IN')}
                label="Website Visits"
                trend={data.visitsTrend}
              />
              <KpiCard
                icon={<Users size={18} className="text-primary-600" />}
                iconBg="bg-sky-50"
                value={data.totalLeadsThisMonth.toString()}
                label={`Leads this month (${data.newLeadsCount} new)`}
                trend={data.leadsTrend}
              />
              <KpiCard
                icon={<Image size={18} className="text-amber-600" />}
                iconBg="bg-amber-50"
                value={data.creativesThisMonth.toString()}
                label={`Creatives / ${client.subscription?.creativesPerMonth ?? 8} limit`}
                badge={data.pendingCreatives > 0 ? `${data.pendingCreatives} pending` : undefined}
                badgeColor="bg-amber-500"
              />
              <KpiCard
                icon={<Megaphone size={18} className="text-green-600" />}
                iconBg="bg-green-50"
                value={data.activeCampaigns.toString()}
                label="Active campaigns"
                badge={data.activeCampaigns > 0 ? 'Live' : undefined}
                badgeColor="bg-green-500"
              />
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              {/* Recent leads */}
              <div className="lg:col-span-2 card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-slate-900">Recent Enquiries</h2>
                  <button onClick={() => setTab('leads')} className="text-xs text-primary-600 font-semibold">View all</button>
                </div>
                {leads.length === 0 ? (
                  <p className="text-center text-slate-400 text-sm py-8">No leads yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {leads.slice(0, 5).map(lead => (
                      <div key={lead.id} className="flex items-center gap-3 py-3">
                        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm flex-shrink-0">
                          {(lead.name ?? '?')[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-slate-900 text-sm truncate">{lead.name ?? 'Anonymous'}</div>
                          <div className="text-slate-400 text-xs truncate">{lead.message ?? lead.source}</div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className={`badge text-xs ${statusBadge(lead.status)}`}>{lead.status.replace('_', ' ')}</span>
                          <div className="text-slate-400 text-xs mt-1">{timeAgo(lead.createdAt)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Plan + account */}
              <div className="space-y-4">
                <div className="card p-5">
                  <h2 className="font-bold text-slate-900 mb-3">Plan</h2>
                  <div className="text-center py-2">
                    <div className="text-2xl font-black text-primary-600 font-display">{client.subscription?.plan ?? 'NONE'}</div>
                    <span className={`badge mt-2 ${statusBadge(client.subscription?.status ?? 'TRIAL')}`}>
                      {client.subscription?.status ?? 'TRIAL'}
                    </span>
                  </div>
                  <div className="mt-3 space-y-1.5 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Creatives/month</span>
                      <span className="font-semibold">{client.subscription?.creativesPerMonth ?? 8}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Meta Ads</span>
                      <span className={client.subscription?.hasMetaAds ? 'text-green-600 font-semibold' : 'text-slate-400'}>
                        {client.subscription?.hasMetaAds ? '✓' : '✗'}
                      </span>
                    </div>
                    {client.subscription?.currentPeriodEnd && (
                      <div className="flex justify-between text-slate-600">
                        <span>Renews</span>
                        <span className="font-semibold text-xs">{new Date(client.subscription.currentPeriodEnd).toLocaleDateString('en-IN')}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="card p-5 space-y-2 text-sm">
                  <h2 className="font-bold text-slate-900 mb-3">Account</h2>
                  <div className="flex gap-2 text-slate-600"><Mail size={13} className="text-slate-400 mt-0.5 flex-shrink-0" />{client.user.email}</div>
                  {client.phone && <div className="flex gap-2 text-slate-600"><Phone size={13} className="text-slate-400 mt-0.5 flex-shrink-0" />{client.phone}</div>}
                  {client.city && <div className="flex gap-2 text-slate-600"><MapPin size={13} className="text-slate-400 mt-0.5 flex-shrink-0" />{client.city}, {client.state}</div>}
                  <div className="flex gap-2 text-slate-400 text-xs"><Calendar size={13} className="mt-0.5 flex-shrink-0" />Joined {new Date(client.user.createdAt).toLocaleDateString('en-IN')}</div>
                  {client.user.lastLoginAt && <div className="text-slate-400 text-xs pl-5">Last login {timeAgo(client.user.lastLoginAt)}</div>}
                </div>
              </div>
            </div>

            {/* Recent creatives */}
            {creatives.length > 0 && (
              <div className="card p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-bold text-slate-900">Recent Creatives</h2>
                  <button onClick={() => setTab('creatives')} className="text-xs text-primary-600 font-semibold">View all</button>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
                  {creatives.slice(0, 8).map((c, i) => (
                    <div key={c.id} className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                      {c.thumbnailUrl ? (
                        <img src={c.thumbnailUrl} alt={c.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className={`w-full h-full flex items-center justify-center text-xs text-white font-semibold text-center p-1 leading-tight
                          bg-gradient-to-br ${i % 4 === 0 ? 'from-primary-500 to-blue-600' : i % 4 === 1 ? 'from-amber-400 to-red-500' : i % 4 === 2 ? 'from-green-500 to-teal-600' : 'from-pink-500 to-purple-600'}`}>
                          {c.type.replace(/_/g, ' ')}
                        </div>
                      )}
                      <span className={`absolute bottom-1 right-1 text-xs px-1 py-0.5 rounded font-bold
                        ${c.status === 'PENDING_APPROVAL' ? 'bg-amber-500 text-white' : 'bg-green-500 text-white'}`}>
                        {c.status === 'PENDING_APPROVAL' ? '!' : '✓'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Leads Tab ─────────────────────────────────────────────────────── */}
        {tab === 'leads' && (
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">All Leads ({leads.length})</h2>
              <div className="flex gap-3 text-xs text-slate-500">
                <span className="text-blue-700 font-semibold">{leads.filter(l => l.status === 'NEW').length} new</span>
                <span className="text-green-700 font-semibold">{leads.filter(l => l.status === 'CONVERTED').length} converted</span>
              </div>
            </div>
            {leads.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-sm">No leads yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Name</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase hidden md:table-cell">Contact</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase hidden sm:table-cell">Source</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Status</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase hidden lg:table-cell">Message</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map(l => (
                      <tr key={l.id} className="table-row">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">{l.name ?? 'Anonymous'}</div>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell text-xs text-slate-500">
                          {l.phone && <div>{l.phone}</div>}
                          {l.email && <div>{l.email}</div>}
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell">
                          <span className="text-xs text-slate-600">{l.source.replace(/_/g, ' ')}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`badge text-xs ${statusBadge(l.status)}`}>{l.status.replace('_', ' ')}</span>
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell text-xs text-slate-400 max-w-xs truncate">{l.message ?? '—'}</td>
                        <td className="px-4 py-3 text-xs text-slate-400">{timeAgo(l.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Campaigns Tab ─────────────────────────────────────────────────── */}
        {tab === 'campaigns' && (
          <div className="space-y-4">
            {campaigns.length === 0 ? (
              <div className="card p-16 text-center text-slate-400 text-sm">No campaigns yet.</div>
            ) : campaigns.map(c => (
              <div key={c.id} className="card p-5">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      {c.status === 'ACTIVE' && <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse-soft" />}
                      <h3 className="font-bold text-slate-900">{c.name}</h3>
                    </div>
                    <p className="text-sm text-slate-500 mt-0.5">{c.platform.join(' · ')} · Daily {formatINR(c.dailyBudget / 100)}</p>
                  </div>
                  <span className={`badge text-xs flex-shrink-0 ${statusBadge(c.status)}`}>{c.status}</span>
                </div>
                <div className="grid grid-cols-4 gap-3 text-center">
                  {[
                    { label: 'Impressions', val: c.impressions.toLocaleString('en-IN') },
                    { label: 'Clicks', val: c.clicks.toLocaleString('en-IN') },
                    { label: 'Leads', val: c.leads.toString() },
                    { label: 'Spent', val: formatINR(c.spend) },
                  ].map(stat => (
                    <div key={stat.label} className="bg-slate-50 rounded-xl p-3">
                      <div className="font-bold text-slate-900 text-lg">{stat.val}</div>
                      <div className="text-xs text-slate-500">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Creatives Tab ─────────────────────────────────────────────────── */}
        {tab === 'creatives' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-500">{creatives.length} total · {data.pendingCreatives} pending approval</div>
            </div>
            {creatives.length === 0 ? (
              <div className="card p-16 text-center text-slate-400 text-sm">No creatives yet.</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {creatives.map((c, i) => (
                  <div key={c.id} className="card overflow-hidden">
                    <div className="relative aspect-video bg-slate-100">
                      {c.thumbnailUrl ? (
                        <img src={c.thumbnailUrl} alt={c.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className={`w-full h-full flex items-center justify-center text-sm text-white font-semibold
                          bg-gradient-to-br ${i % 4 === 0 ? 'from-primary-500 to-blue-600' : i % 4 === 1 ? 'from-amber-400 to-red-500' : i % 4 === 2 ? 'from-green-500 to-teal-600' : 'from-pink-500 to-purple-600'}`}>
                          {c.type.replace(/_/g, ' ')}
                        </div>
                      )}
                      <span className={`absolute top-2 right-2 text-xs px-2 py-0.5 rounded-full font-bold
                        ${c.status === 'PENDING_APPROVAL' ? 'bg-amber-500 text-white' : c.status === 'PUBLISHED' ? 'bg-green-500 text-white' : 'bg-slate-700 text-white'}`}>
                        {c.status === 'PENDING_APPROVAL' ? 'Pending' : c.status === 'PUBLISHED' ? 'Live' : 'Approved'}
                      </span>
                      {c.isAiGenerated && (
                        <span className="absolute top-2 left-2 text-xs px-1.5 py-0.5 rounded-full bg-primary-600 text-white font-bold">AI</span>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-sm font-semibold text-slate-900 truncate">{c.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{c.platform.join(' · ')} · {c.month}/{c.year}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Website Tab ───────────────────────────────────────────────────── */}
        {tab === 'website' && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Website details */}
            <div className="space-y-4">
              <div className="card p-5 space-y-3">
                <h2 className="font-bold text-slate-900">Website</h2>
                {client.website ? (
                  <>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Subdomain</span>
                        <code className="text-xs bg-slate-100 px-2 py-0.5 rounded">{client.website.subdomain}</code>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Status</span>
                        <span className={`badge text-xs ${statusBadge(client.website.status)}`}>{client.website.status}</span>
                      </div>
                      {client.website.customDomain && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Custom Domain</span>
                          <span className="text-slate-700 text-xs">{client.website.customDomain}</span>
                        </div>
                      )}
                      {client.website.publishedAt && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Published</span>
                          <span className="text-slate-600 text-xs">{new Date(client.website.publishedAt).toLocaleDateString('en-IN')}</span>
                        </div>
                      )}
                    </div>
                    <a
                      href={`/sites/${client.website.subdomain}`}
                      target="_blank"
                      rel="noopener"
                      className="flex items-center justify-center gap-2 py-2 text-primary-600 border border-primary-200 rounded-xl text-sm font-semibold hover:bg-primary-50 transition-colors"
                    >
                      <ExternalLink size={14} /> Open Website
                    </a>
                  </>
                ) : (
                  <p className="text-slate-400 text-sm">No website created yet.</p>
                )}
              </div>

              {/* Brand profile */}
              <div className="card p-5 space-y-3">
                <h2 className="font-bold text-slate-900 text-sm">Brand Profile</h2>
                <div className="space-y-3 text-sm">
                  {[
                    { label: 'Description', val: client.description },
                    { label: 'Target Audience', val: client.targetAudience },
                    { label: 'USP', val: client.usp },
                  ].filter(x => x.val).map(({ label, val }) => (
                    <div key={label}>
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{label}</div>
                      <div className="text-slate-700 text-xs">{val}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Products */}
            <div className="card overflow-hidden">
              <div className="p-4 border-b border-slate-100">
                <h2 className="font-bold text-slate-900">Products / Services ({products.length})</h2>
              </div>
              {products.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">No products yet.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {products.map(p => (
                    <div key={p.id} className="flex items-center gap-3 px-4 py-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                        <Package size={15} className="text-slate-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-slate-900 text-sm truncate">{p.name}</div>
                        {p.category && <div className="text-xs text-slate-400">{p.category}</div>}
                      </div>
                      {p.price && (
                        <div className="text-sm font-bold text-slate-900 flex-shrink-0">{formatINR(Number(p.price))}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── KPI helper component ───────────────────────────────────────────────────────

function KpiCard({
  icon, iconBg, value, label, trend, badge, badgeColor,
}: {
  icon: React.ReactNode; iconBg: string;
  value: string; label: string;
  trend?: number; badge?: string; badgeColor?: string;
}) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2 ${iconBg} rounded-xl`}>{icon}</div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-semibold ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
            {trend >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {Math.abs(trend)}%
          </div>
        )}
        {badge && !trend && (
          <span className={`text-xs font-bold ${badgeColor} text-white px-2 py-0.5 rounded-full`}>{badge}</span>
        )}
      </div>
      <div className="text-2xl font-bold text-slate-900 font-display">{value}</div>
      <div className="text-slate-500 text-xs mt-0.5">{label}</div>
    </div>
  );
}
