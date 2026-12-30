import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { sendWeeklyDigestEmail } from '@/lib/email';
import { apiError, apiOk } from '@/lib/utils';

export async function POST(req: NextRequest) {
  const secret =
    req.headers.get('x-cron-secret') ??
    req.nextUrl.searchParams.get('secret');
  if (!secret || secret !== process.env.CRON_SECRET) {
    return apiError('Unauthorized', 401);
  }

  const now     = new Date();
  const weekEnd = new Date(now);
  weekEnd.setHours(23, 59, 59, 999);
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 6);
  weekStart.setHours(0, 0, 0, 0);

  const weekLabel = `${weekStart.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – ${weekEnd.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;

  const clients = await db.client.findMany({
    where: { isActive: true },
    include: {
      user:    { select: { email: true } },
    },
  });

  let sent   = 0;
  let errors = 0;

  for (const client of clients) {
    try {
      const [websiteVisits, newLeads, bookings, creativesApproved, activeCampaigns] = await Promise.all([
        db.websiteVisit.count({
          where: { website: { clientId: client.id }, createdAt: { gte: weekStart, lte: weekEnd } },
        }),
        db.lead.count({
          where: { clientId: client.id, createdAt: { gte: weekStart, lte: weekEnd } },
        }),
        db.booking.count({
          where: { clientId: client.id, createdAt: { gte: weekStart, lte: weekEnd } },
        }),
        db.creative.count({
          where: { clientId: client.id, status: 'APPROVED', updatedAt: { gte: weekStart, lte: weekEnd } },
        }),
        db.campaign.count({
          where: { clientId: client.id, status: 'ACTIVE' },
        }),
      ]);

      // Skip if zero activity — no point emailing inactive clients
      if (websiteVisits + newLeads + bookings + creativesApproved === 0) continue;

      await sendWeeklyDigestEmail(
        client.user.email,
        client.businessName,
        weekLabel,
        { websiteVisits, newLeads, bookings, creativesApproved, activeCampaigns },
      );
      sent++;
    } catch (e) {
      console.error(`[weekly-digest] Client ${client.id}:`, e);
      errors++;
    }
  }

  return apiOk({ sent, errors, total: clients.length, week: weekLabel });
}
