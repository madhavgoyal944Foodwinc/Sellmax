import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';

export async function GET() {
  try {
    await requireAdmin();

    const now    = new Date();
    const mStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lEnd   = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    const [
      totalClients, activeClients, trialClients, cancelledClients,
      newClientsThisMonth, newClientsLastMonth,
      totalLeads, leadsThisMonth, leadsLastMonth,
      pendingCreatives, totalRevenue,
      starterActive, growthActive, proActive,
      recentLeads,
    ] = await Promise.all([
      db.client.count(),
      db.subscription.count({ where: { status: 'ACTIVE' } }),
      db.subscription.count({ where: { status: 'TRIAL' } }),
      db.subscription.count({ where: { status: 'CANCELLED' } }),
      db.client.count({ where: { createdAt: { gte: mStart } } }),
      db.client.count({ where: { createdAt: { gte: lStart, lte: lEnd } } }),
      db.lead.count(),
      db.lead.count({ where: { createdAt: { gte: mStart } } }),
      db.lead.count({ where: { createdAt: { gte: lStart, lte: lEnd } } }),
      db.creative.count({ where: { status: 'PENDING_APPROVAL' } }),
      db.payment.aggregate({ where: { status: 'CAPTURED' }, _sum: { amount: true } }),
      db.subscription.count({ where: { plan: 'STARTER', status: 'ACTIVE' } }),
      db.subscription.count({ where: { plan: 'GROWTH',  status: 'ACTIVE' } }),
      db.subscription.count({ where: { plan: 'PROFESSIONAL', status: 'ACTIVE' } }),
      db.lead.findMany({
        take: 10, orderBy: { createdAt: 'desc' },
        include: { client: { select: { businessName: true } } },
      }),
    ]);

    const mrr = (starterActive * 999 + growthActive * 2999 + proActive * 5999) * 100;

    return apiOk({
      clients: { total: totalClients, active: activeClients, trial: trialClients, cancelled: cancelledClients, newThisMonth: newClientsThisMonth, newLastMonth: newClientsLastMonth },
      leads:   { total: totalLeads, thisMonth: leadsThisMonth, lastMonth: leadsLastMonth },
      creatives: { pendingApproval: pendingCreatives },
      revenue:   { totalLifetime: totalRevenue._sum.amount ?? 0, mrr },
      plans:     { starter: starterActive, growth: growthActive, professional: proActive },
      recentLeads,
    });
  } catch {
    return apiError('Unauthorized', 401);
  }
}
