import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

export async function POST(req: NextRequest) {
  const secret =
    req.headers.get('x-cron-secret') ??
    req.nextUrl.searchParams.get('secret');
  if (!secret || secret !== process.env.CRON_SECRET) {
    return apiError('Unauthorized', 401);
  }

  const accessToken = process.env.META_ACCESS_TOKEN;
  if (!accessToken) return apiError('META_ACCESS_TOKEN not configured', 500);

  const campaigns = await db.campaign.findMany({
    where: { status: 'ACTIVE', metaCampaignId: { not: null } },
  });

  let synced = 0;
  let errors = 0;

  for (const campaign of campaigns) {
    try {
      const url =
        `https://graph.facebook.com/v18.0/${campaign.metaCampaignId}/insights` +
        `?fields=impressions,clicks,spend&date_preset=lifetime&access_token=${accessToken}`;

      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) {
        console.error(`[sync-campaigns] Meta API error for ${campaign.id}:`, await res.text());
        errors++;
        continue;
      }

      const json = await res.json();
      const insights = json.data?.[0];
      if (!insights) continue;

      await db.campaign.update({
        where: { id: campaign.id },
        data: {
          impressions: parseInt(insights.impressions ?? '0', 10),
          clicks:      parseInt(insights.clicks ?? '0', 10),
          spend:       Math.round(parseFloat(insights.spend ?? '0') * 100), // rupees → paise
        },
      });
      synced++;
    } catch (e) {
      console.error(`[sync-campaigns] Campaign ${campaign.id}:`, e);
      errors++;
    }
  }

  return apiOk({ synced, errors, total: campaigns.length });
}
