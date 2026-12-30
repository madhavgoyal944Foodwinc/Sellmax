import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { sendLeadFollowUpReminderEmail } from '@/lib/email';
import { apiError, apiOk } from '@/lib/utils';

// Runs daily. Finds NEW leads that are 24–48 hours old and emails the client.
// The 24–48h window means each lead triggers exactly one reminder.
export async function POST(req: NextRequest) {
  const secret =
    req.headers.get('x-cron-secret') ??
    req.nextUrl.searchParams.get('secret');
  if (!secret || secret !== process.env.CRON_SECRET) {
    return apiError('Unauthorized', 401);
  }

  const now    = new Date();
  const cutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 24h ago
  const oldest = new Date(now.getTime() - 48 * 60 * 60 * 1000); // 48h ago

  // Find NEW leads created 24–48h ago
  const staleLeads = await db.lead.findMany({
    where: {
      status:    'NEW',
      createdAt: { gte: oldest, lte: cutoff },
    },
    include: {
      client: {
        include: { user: { select: { email: true } } },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  // Group by client
  const byClient: Record<string, typeof staleLeads> = {};
  for (const lead of staleLeads) {
    if (!byClient[lead.clientId]) byClient[lead.clientId] = [];
    byClient[lead.clientId].push(lead);
  }

  let sent   = 0;
  let errors = 0;

  for (const clientId of Object.keys(byClient)) {
    const leads  = byClient[clientId];
    const client = leads[0].client;
    try {
      const formatted = leads.map((l: typeof staleLeads[0]) => ({
        name:     l.name,
        phone:    l.phone ?? '',
        source:   String(l.source),
        hoursAgo: Math.round((now.getTime() - l.createdAt.getTime()) / (60 * 60 * 1000)),
      }));

      await sendLeadFollowUpReminderEmail(
        client.user.email,
        client.businessName,
        formatted,
      );
      sent++;
    } catch (e) {
      console.error(`[lead-followup] Client ${client.id}:`, e);
      errors++;
    }
  }

  return apiOk({
    sent,
    errors,
    staleLeads: staleLeads.length,
    clientsNotified: Object.keys(byClient).length,
  });
}
