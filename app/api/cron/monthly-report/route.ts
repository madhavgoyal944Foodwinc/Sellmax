import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { sendMonthlyReportEmail } from '@/lib/email';
import { apiError, apiOk } from '@/lib/utils';

export async function POST(req: NextRequest) {
  const secret =
    req.headers.get('x-cron-secret') ??
    req.nextUrl.searchParams.get('secret');
  if (!secret || secret !== process.env.CRON_SECRET) {
    return apiError('Unauthorized', 401);
  }

  // Target: last calendar month
  const now = new Date();
  const year  = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  const month = now.getMonth() === 0 ? 12 : now.getMonth(); // 1-indexed

  const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
  const end   = new Date(year, month,     0, 23, 59, 59, 999);
  const monthLabel = start.toLocaleString('en-IN', { month: 'long', year: 'numeric' });

  const clients = await db.client.findMany({
    where: { isActive: true },
    include: {
      user:    { select: { email: true } },
      website: { select: { subdomain: true } },
    },
  });

  let sent   = 0;
  let errors = 0;

  for (const client of clients) {
    try {
      const [websiteVisits, totalLeads, adLeads, creativesPublished, campaigns] = await Promise.all([
        db.websiteVisit.count({
          where: { website: { clientId: client.id }, createdAt: { gte: start, lte: end } },
        }),
        db.lead.count({
          where: { clientId: client.id, createdAt: { gte: start, lte: end } },
        }),
        db.lead.count({
          where: { clientId: client.id, source: 'META_ADS', createdAt: { gte: start, lte: end } },
        }),
        db.creative.count({
          where: { clientId: client.id, status: 'APPROVED', updatedAt: { gte: start, lte: end } },
        }),
        db.campaign.findMany({
          where:  { clientId: client.id },
          select: { spend: true },
        }),
      ]);

      const adSpend = campaigns.reduce((sum, c) => sum + c.spend, 0);

      await db.monthlyReport.upsert({
        where:  { clientId_month_year: { clientId: client.id, month, year } },
        create: { clientId: client.id, month, year, websiteVisits, totalLeads, creativesPublished, adSpend, adLeads, sentAt: new Date() },
        update: { websiteVisits, totalLeads, creativesPublished, adSpend, adLeads, sentAt: new Date() },
      });

      const reportUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`;
      await sendMonthlyReportEmail(
        client.user.email,
        client.businessName,
        reportUrl,
        monthLabel,
        { websiteVisits, totalLeads, creativesPublished, adSpend, adLeads }
      );
      sent++;
    } catch (e) {
      console.error(`[monthly-report] Client ${client.id}:`, e);
      errors++;
    }
  }

  return apiOk({ sent, errors, total: clients.length, month: monthLabel });
}
