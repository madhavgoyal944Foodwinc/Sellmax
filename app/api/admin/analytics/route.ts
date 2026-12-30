import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

export async function GET() {
  try {
    await requireAdmin();

    const now     = new Date();
    const months: Array<{ label: string; start: Date; end: Date }> = [];

    // Build last 6 months
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end   = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
      months.push({
        label: start.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
        start,
        end,
      });
    }

    // Plan distribution
    const planCounts = await db.subscription.groupBy({
      by:    ['plan', 'status'],
      _count: true,
    });

    const planDist: Record<string, number> = { STARTER: 0, GROWTH: 0, PROFESSIONAL: 0 };
    const statusDist: Record<string, number> = { ACTIVE: 0, TRIAL: 0, CANCELLED: 0, EXPIRED: 0, PAST_DUE: 0 };
    const PLAN_PRICES: Record<string, number> = { STARTER: 99900, GROWTH: 299900, PROFESSIONAL: 599900 };

    let mrr = 0;
    for (const row of planCounts) {
      planDist[row.plan] = (planDist[row.plan] ?? 0) + row._count;
      statusDist[row.status] = (statusDist[row.status] ?? 0) + row._count;
      if (row.status === 'ACTIVE') {
        mrr += (PLAN_PRICES[row.plan] ?? 0) * row._count;
      }
    }

    // New clients per month
    const clientsByMonth = await Promise.all(
      months.map(m =>
        db.client.count({ where: { createdAt: { gte: m.start, lte: m.end } } })
      )
    );

    // Revenue per month (from payments)
    const revenueByMonth = await Promise.all(
      months.map(m =>
        db.payment.aggregate({
          where:  { status: 'CAPTURED', createdAt: { gte: m.start, lte: m.end } },
          _sum:   { amount: true },
        }).then(r => r._sum.amount ?? 0)
      )
    );

    // Totals
    const [
      totalClients,
      activeClients,
      totalLeads,
      totalBookings,
      totalCreatives,
      websiteVisitsThisMonth,
    ] = await Promise.all([
      db.client.count(),
      db.client.count({ where: { isActive: true } }),
      db.lead.count(),
      db.booking.count(),
      db.creative.count({ where: { status: 'PUBLISHED' } }),
      db.websiteVisit.count({
        where: { createdAt: { gte: months[5].start, lte: months[5].end } },
      }),
    ]);

    // Top clients by leads this month
    const topByLeads = await db.lead.groupBy({
      by:    ['clientId'],
      where: { createdAt: { gte: months[5].start, lte: months[5].end } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take:  5,
    });

    const topClientIds = topByLeads.map(r => r.clientId);
    const topClientNames = topClientIds.length
      ? await db.client.findMany({
          where:  { id: { in: topClientIds } },
          select: { id: true, businessName: true },
        })
      : [];

    const topLeadsClients = topByLeads.map(r => ({
      clientId:     r.clientId,
      businessName: topClientNames.find(c => c.id === r.clientId)?.businessName ?? r.clientId,
      leads:        r._count.id,
    }));

    return apiOk({
      mrr,
      totalClients,
      activeClients,
      totalLeads,
      totalBookings,
      totalCreatives,
      websiteVisitsThisMonth,
      planDist,
      statusDist,
      monthlyLabels:  months.map(m => m.label),
      newClientsByMonth:  clientsByMonth,
      revenueByMonth:     revenueByMonth.map(v => Number(v)),
      topLeadsClients,
    });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    console.error('[admin analytics]', err);
    return apiError('Failed', 500);
  }
}
