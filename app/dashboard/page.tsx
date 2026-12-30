import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { formatINR, formatDate, timeAgo, statusColor } from '@/lib/utils';
import { redirect } from 'next/navigation';
import { TrendingUp, TrendingDown, Users, Image, Megaphone, Globe, ArrowRight, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import OnboardingChecklist from './OnboardingChecklist';

export default async function DashboardPage() {
  let client, session;
  try { ({ client, session } = await getClientFromSession()); }
  catch { redirect('/login'); }

  const now    = new Date();
  const mStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const mEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const lmS    = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lmE    = new Date(now.getFullYear(), now.getMonth(), 0);

  // Parallel data fetch
  const [
    totalLeads, newLeads, lastMonthLeads,
    pendingCreatives, approvedCreatives,
    activeCampaigns,
    websiteVisits, lastMonthVisits,
    recentLeads,
    recentCreatives,
  ] = await Promise.all([
    db.lead.count({ where: { clientId: client.id, createdAt: { gte: mStart, lte: mEnd } } }),
    db.lead.count({ where: { clientId: client.id, status: 'NEW' } }),
    db.lead.count({ where: { clientId: client.id, createdAt: { gte: lmS, lte: lmE } } }),
    db.creative.count({ where: { clientId: client.id, status: 'PENDING_APPROVAL' } }),
    db.creative.count({ where: { clientId: client.id, status: { in: ['APPROVED', 'PUBLISHED'] } } }),
    db.campaign.count({ where: { clientId: client.id, status: 'ACTIVE' } }),
    db.websiteVisit.count({ where: { website: { clientId: client.id }, createdAt: { gte: mStart } } }),
    db.websiteVisit.count({ where: { website: { clientId: client.id }, createdAt: { gte: lmS, lte: lmE } } }),
    db.lead.findMany({
      where: { clientId: client.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    db.creative.findMany({
      where: { clientId: client.id },
      orderBy: { createdAt: 'desc' },
      take: 4,
    }),
  ]);

  const visitsTrend = lastMonthVisits > 0
    ? Math.round(((websiteVisits - lastMonthVisits) / lastMonthVisits) * 100) : 0;
  const leadsTrend = lastMonthLeads > 0
    ? Math.round(((totalLeads - lastMonthLeads) / lastMonthLeads) * 100) : 0;

  const activeCampaignData = await db.campaign.findMany({
    where: { clientId: client.id, status: 'ACTIVE' },
    select: { id: true, name: true, spend: true, leads: true, clicks: true, impressions: true },
    take: 3,
  });

  const sub = client.subscription;
  const currentMonth = now.getMonth() + 1;
  const currentYear  = now.getFullYear();
  const creativesThisMonth = await db.creative.count({
    where: { clientId: client.id, month: currentMonth, year: currentYear },
  });

  // Onboarding checklist data
  const [productsCount, publishedWebsite, totalCreatives] = await Promise.all([
    db.product.count({ where: { clientId: client.id } }),
    db.clientWebsite.findFirst({ where: { clientId: client.id, status: 'PUBLISHED' }, select: { id: true } }),
    db.creative.count({ where: { clientId: client.id } }),
  ]);

  const onboardingSteps = [
    {
      label: 'Complete your business profile',
      done:  !!(client.description && client.phone),
      href:  '/dashboard/settings',
      hint:  'Add your business description and phone number',
    },
    {
      label: 'Upload your logo',
      done:  !!client.logoUrl,
      href:  '/dashboard/website',
      hint:  'Your logo appears on your website and creatives',
    },
    {
      label: 'Add products or services',
      done:  productsCount > 0,
      href:  '/dashboard/website',
      hint:  'Add at least one product or service to your catalogue',
    },
    {
      label: 'Publish your website',
      done:  !!publishedWebsite,
      href:  '/dashboard/website',
      hint:  'Make your website live so customers can find you',
    },
    {
      label: 'Request your first creative',
      done:  totalCreatives > 0,
      href:  '/dashboard/creatives',
      hint:  'Ask our team to design a post, banner or festival greeting',
    },
    {
      label: 'Connect your WhatsApp',
      done:  !!client.whatsappNumber,
      href:  '/dashboard/settings',
      hint:  'Get WhatsApp notifications for every new lead',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">
            Good {now.getHours() < 12 ? 'morning' : now.getHours() < 17 ? 'afternoon' : 'evening'}, {session.user.name.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">Here's your digital presence overview for {formatDate(now)}.</p>
        </div>
        {pendingCreatives > 0 && (
          <Link href="/dashboard/creatives?status=PENDING_APPROVAL"
            className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl px-4 py-2 text-sm font-semibold hover:bg-amber-100 transition-colors">
            <AlertCircle size={16} />
            {pendingCreatives} creative{pendingCreatives > 1 ? 's' : ''} need approval
          </Link>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Website Visits */}
        <div className="stat-card">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 bg-blue-50 rounded-xl"><Globe size={18} className="text-blue-600" /></div>
            <div className={`flex items-center gap-1 text-xs font-semibold ${visitsTrend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {visitsTrend >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
              {Math.abs(visitsTrend)}%
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 font-display">{websiteVisits.toLocaleString('en-IN')}</div>
          <div className="text-slate-500 text-xs mt-0.5">Website Visits this month</div>
        </div>

        {/* Total Leads */}
        <div className="stat-card">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 bg-sky-50 rounded-xl"><Users size={18} className="text-primary-600" /></div>
            <div className={`flex items-center gap-1 text-xs font-semibold ${leadsTrend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {leadsTrend >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
              {Math.abs(leadsTrend)}%
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 font-display">{totalLeads}</div>
          <div className="text-slate-500 text-xs mt-0.5">Leads this month <span className="text-primary-600 font-semibold">({newLeads} new)</span></div>
        </div>

        {/* Creatives */}
        <div className="stat-card">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 bg-amber-50 rounded-xl"><Image size={18} className="text-amber-600" /></div>
            {pendingCreatives > 0 && (
              <span className="text-xs font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full">
                {pendingCreatives} pending
              </span>
            )}
          </div>
          <div className="text-2xl font-bold text-slate-900 font-display">{creativesThisMonth}</div>
          <div className="text-slate-500 text-xs mt-0.5">
            Creatives this month{' '}
            <span className="text-slate-400">/ {sub?.creativesPerMonth ?? 8} limit</span>
          </div>
        </div>

        {/* Active Campaigns */}
        <div className="stat-card">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 bg-green-50 rounded-xl"><Megaphone size={18} className="text-green-600" /></div>
            {activeCampaigns > 0 && (
              <span className="text-xs font-bold bg-green-500 text-white px-2 py-0.5 rounded-full">Live</span>
            )}
          </div>
          <div className="text-2xl font-bold text-slate-900 font-display">{activeCampaigns}</div>
          <div className="text-slate-500 text-xs mt-0.5">Active campaigns</div>
        </div>
      </div>

      {/* Onboarding checklist — hidden once all steps done */}
      <OnboardingChecklist steps={onboardingSteps} />

      {/* Main grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Leads */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-900">Recent Enquiries</h2>
            <Link href="/dashboard/leads" className="text-xs text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {recentLeads.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              <Users size={28} className="mx-auto mb-2 opacity-30" />
              No leads yet. Your website and ads will generate them!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentLeads.map(lead => (
                <div key={lead.id} className="flex items-center gap-3 py-3">
                  <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm flex-shrink-0">
                    {lead.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-900 text-sm truncate">{lead.name}</div>
                    <div className="text-slate-400 text-xs truncate">{lead.message ?? lead.source}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className={`badge text-xs ${statusColor(lead.status)}`}>{lead.status.replace('_', ' ')}</span>
                    <div className="text-slate-400 text-xs mt-1">{timeAgo(lead.createdAt)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Subscription + Quick Actions */}
        <div className="space-y-4">
          {/* Subscription card */}
          <div className="card p-5">
            <h2 className="font-bold text-slate-900 mb-3">Your Plan</h2>
            <div className="text-center py-3">
              <div className="text-3xl font-black text-primary-600 font-display">{sub?.plan ?? 'STARTER'}</div>
              <div className={`badge mt-2 ${statusColor(sub?.status ?? 'TRIAL')}`}>{sub?.status ?? 'TRIAL'}</div>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Creatives/month</span>
                <span className="font-semibold">{sub?.creativesPerMonth ?? 8}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Meta Ads</span>
                <span className={sub?.hasMetaAds ? 'text-green-600 font-semibold' : 'text-slate-400'}>
                  {sub?.hasMetaAds ? '✓ Included' : '✗ Not included'}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Next billing</span>
                <span className="font-semibold">
                  {sub?.currentPeriodEnd ? formatDate(sub.currentPeriodEnd) : 'Trial'}
                </span>
              </div>
            </div>
            <Link href="/dashboard/billing"
              className="mt-4 w-full flex items-center justify-center gap-2 py-2 text-primary-600 hover:bg-primary-50 rounded-xl text-sm font-semibold transition-colors border border-primary-200">
              Manage Billing
            </Link>
          </div>

          {/* Recent Creatives */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-slate-900 text-sm">Recent Creatives</h2>
              <Link href="/dashboard/creatives" className="text-xs text-primary-600 font-semibold">View all</Link>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {recentCreatives.map((c, i) => (
                <div key={c.id} className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  {c.thumbnailUrl ? (
                    <img src={c.thumbnailUrl} alt={c.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className={`w-full h-full flex items-center justify-center text-xs text-white font-semibold
                      bg-gradient-to-br ${i % 4 === 0 ? 'from-primary-500 to-blue-600' : i % 4 === 1 ? 'from-amber-400 to-red-500' : i % 4 === 2 ? 'from-green-500 to-teal-600' : 'from-pink-500 to-purple-600'}`}>
                      {c.type.replace(/_/g, ' ')}
                    </div>
                  )}
                  <span className={`absolute bottom-1 right-1 text-xs px-1.5 py-0.5 rounded font-bold
                    ${c.status === 'PENDING_APPROVAL' ? 'bg-amber-500 text-white' : 'bg-green-500 text-white'}`}>
                    {c.status === 'PENDING_APPROVAL' ? 'Pending' : c.status === 'APPROVED' ? 'OK' : 'Live'}
                  </span>
                </div>
              ))}
              {recentCreatives.length === 0 && (
                <div className="col-span-2 text-center py-4 text-slate-400 text-xs">
                  Your first creatives are being prepared.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Active Campaigns strip */}
      {activeCampaignData.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-900">Live Campaigns</h2>
            <Link href="/dashboard/campaigns" className="text-xs text-primary-600 font-semibold flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {activeCampaignData.map(c => (
              <div key={c.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse-soft" />
                  <span className="font-semibold text-sm text-slate-900 truncate">{c.name}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div><div className="font-bold text-slate-900">{c.impressions.toLocaleString('en-IN')}</div><div className="text-slate-500">Impressions</div></div>
                  <div><div className="font-bold text-slate-900">{c.clicks.toLocaleString('en-IN')}</div><div className="text-slate-500">Clicks</div></div>
                  <div><div className="font-bold text-primary-600">{c.leads}</div><div className="text-slate-500">Leads</div></div>
                </div>
                <div className="mt-2 text-xs text-slate-500 text-right">{formatINR(c.spend)} spent</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
