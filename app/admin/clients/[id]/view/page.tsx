import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import AdminClientDashboardView from './AdminClientDashboardView';
import type { AdminClientDashboardData } from './AdminClientDashboardView';

export async function generateMetadata({ params }: { params: { id: string } }) {
  const client = await db.client.findUnique({ where: { id: params.id }, select: { businessName: true } });
  return { title: client ? `Admin View: ${client.businessName}` : 'Client Dashboard' };
}

export default async function AdminClientViewPage({ params }: { params: { id: string } }) {
  await requireAdmin();

  const now    = new Date();
  const mStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const mEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const lmS    = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lmE    = new Date(now.getFullYear(), now.getMonth(), 0);

  const client = await db.client.findUnique({
    where: { id: params.id },
    include: {
      user:         { select: { email: true, name: true, createdAt: true, lastLoginAt: true } },
      subscription: true,
      website:      true,
      products:     { orderBy: { sortOrder: 'asc' } },
      creatives:    { orderBy: { createdAt: 'desc' } },
      leads:        { orderBy: { createdAt: 'desc' } },
      campaigns:    { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!client) notFound();

  const [
    totalLeadsThisMonth,
    lastMonthLeads,
    websiteVisitsThisMonth,
    lastMonthVisits,
  ] = await Promise.all([
    db.lead.count({ where: { clientId: client.id, createdAt: { gte: mStart, lte: mEnd } } }),
    db.lead.count({ where: { clientId: client.id, createdAt: { gte: lmS, lte: lmE } } }),
    db.websiteVisit.count({ where: { website: { clientId: client.id }, createdAt: { gte: mStart } } }),
    db.websiteVisit.count({ where: { website: { clientId: client.id }, createdAt: { gte: lmS, lte: lmE } } }),
  ]);

  const visitsTrend = lastMonthVisits > 0
    ? Math.round(((websiteVisitsThisMonth - lastMonthVisits) / lastMonthVisits) * 100) : 0;
  const leadsTrend = lastMonthLeads > 0
    ? Math.round(((totalLeadsThisMonth - lastMonthLeads) / lastMonthLeads) * 100) : 0;

  const cm = now.getMonth() + 1;
  const cy = now.getFullYear();

  const creativesThisMonth = client.creatives.filter(c => c.month === cm && c.year === cy).length;
  const pendingCreatives   = client.creatives.filter(c => c.status === 'PENDING_APPROVAL').length;
  const activeCampaigns    = client.campaigns.filter(c => c.status === 'ACTIVE').length;
  const newLeadsCount      = client.leads.filter(l => l.status === 'NEW').length;

  const data: AdminClientDashboardData = {
    client: {
      id:            client.id,
      businessName:  client.businessName,
      businessSlug:  client.businessSlug,
      category:      client.category,
      phone:         client.phone,
      city:          client.city,
      state:         client.state,
      description:   client.description,
      targetAudience: client.targetAudience,
      usp:           client.usp,
      website:       client.website,
      subscription:  client.subscription ? {
        plan:              client.subscription.plan,
        status:            client.subscription.status,
        currentPeriodEnd:  client.subscription.currentPeriodEnd,
        creativesPerMonth: client.subscription.creativesPerMonth,
        videosPerMonth:    client.subscription.videosPerMonth,
        hasMetaAds:        client.subscription.hasMetaAds,
        hasLeadDashboard:  client.subscription.hasLeadDashboard,
      } : null,
      user: client.user,
    },
    leads:     client.leads,
    campaigns: client.campaigns,
    creatives: client.creatives,
    products:  client.products,
    totalLeadsThisMonth,
    newLeadsCount,
    leadsTrend,
    pendingCreatives,
    creativesThisMonth,
    activeCampaigns,
    websiteVisitsThisMonth,
    visitsTrend,
  };

  return <AdminClientDashboardView data={data} />;
}
