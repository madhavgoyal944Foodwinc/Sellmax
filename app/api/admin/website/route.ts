import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk, getSubdomainUrl } from '@/lib/utils';
import { sendWebsiteLiveEmail } from '@/lib/email';

const schema = z.object({
  websiteId: z.string().min(1),
  status:    z.enum(['PUBLISHED', 'DRAFT']),
});

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { websiteId, status } = schema.parse(body);

    const wasPublished = status === 'PUBLISHED';

    const website = await db.clientWebsite.update({
      where: { id: websiteId },
      data:  { status },
      include: {
        client: {
          include: { user: { select: { email: true } } },
        },
      },
    });

    if (wasPublished) {
      const siteUrl = getSubdomainUrl(website.subdomain);
      sendWebsiteLiveEmail(
        website.client.user.email,
        website.client.businessName,
        siteUrl,
      ).catch(console.error);
    }

    return apiOk({ website });
  } catch (err: any) {
    if (err.name === 'ZodError') return apiError('Invalid request', 400);
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    if (err.code === 'P2025') return apiError('Website not found', 404);
    return apiError('Update failed', 500);
  }
}
