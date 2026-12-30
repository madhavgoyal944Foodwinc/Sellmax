import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { apiOk } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const { slug } = await req.json();
    if (!slug) return apiOk({});

    const website = await db.clientWebsite.findUnique({ where: { subdomain: slug } });
    if (!website) return apiOk({});

    const ip        = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null;
    const userAgent = req.headers.get('user-agent') ?? null;
    const referrer  = req.headers.get('referer') ?? null;

    await Promise.all([
      db.websiteVisit.create({
        data: { websiteId: website.id, ip, userAgent, referrer },
      }),
      db.analyticsEvent.create({
        data: { clientId: website.clientId, event: 'website_visit', source: 'website' },
      }),
    ]);

    return apiOk({});
  } catch {
    return apiOk({}); // silent — never break the page
  }
}
