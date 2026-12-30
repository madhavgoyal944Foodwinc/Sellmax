import { NextRequest } from 'next/server';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, subMonths } from 'date-fns';

export async function GET(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const { searchParams } = new URL(req.url);
    const months = parseInt(searchParams.get('months') ?? '3', 10);

    const now    = new Date();
    const start  = startOfMonth(subMonths(now, months - 1));
    const end    = endOfMonth(now);

    // Leads over time
    const leadsRaw = await db.lead.findMany({
      where: { clientId: client.id, createdAt: { gte: start, lte: end } },
      select: { createdAt: true, source: true, status: true },
    });

    // Website visits over time
    const visitsRaw = await db.websiteVisit.findMany({
      where: { website: { clientId: client.id }, createdAt: { gte: start, lte: end } },
      select: { createdAt: true },
    });

    // Campaign performance
    const campaigns = await db.campaign.findMany({
      where: { clientId: client.id },
      select: { name: true, status: true, impressions: true, clicks: true, leads: true, spend: true },
    });

    // Monthly breakdown
    const monthlyData: Array<{ month: string; leads: number; visits: number; spend: number }> = [];
    for (let i = months - 1; i >= 0; i--) {
      const mDate  = subMonths(now, i);
      const mStart = startOfMonth(mDate);
      const mEnd   = endOfMonth(mDate);
      const lCount = leadsRaw.filter(l => l.createdAt >= mStart && l.createdAt <= mEnd).length;
      const vCount = visitsRaw.filter(v => v.createdAt >= mStart && v.createdAt <= mEnd).length;
      monthlyData.push({
        month:  format(mDate, 'MMM yyyy'),
        leads:  lCount,
        visits: vCount,
        spend:  0, // from campaign data
      });
    }

    // Lead sources breakdown
    const sourceBreakdown = leadsRaw.reduce<Record<string, number>>((acc, l) => {
      acc[l.source] = (acc[l.source] ?? 0) + 1;
      return acc;
    }, {});

    // Lead status funnel
    const statusFunnel = leadsRaw.reduce<Record<string, number>>((acc, l) => {
      acc[l.status] = (acc[l.status] ?? 0) + 1;
      return acc;
    }, {});

    return apiOk({
      monthlyData,
      sourceBreakdown,
      statusFunnel,
      campaigns,
      totals: {
        leads:  leadsRaw.length,
        visits: visitsRaw.length,
        converted: leadsRaw.filter(l => l.status === 'CONVERTED').length,
      },
    });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed to load analytics', 500);
  }
}
