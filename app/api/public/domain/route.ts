// Public endpoint — used by middleware to resolve custom domains to site slugs
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const domain = req.nextUrl.searchParams.get('domain');
    if (!domain) return apiError('domain is required', 400);

    const website = await db.clientWebsite.findUnique({
      where: { customDomain: domain },
      select: { subdomain: true, status: true },
    });

    if (!website || website.status !== 'PUBLISHED') {
      return apiOk({ found: false, slug: null });
    }

    return apiOk({ found: true, slug: website.subdomain });
  } catch {
    return apiError('Lookup failed', 500);
  }
}
