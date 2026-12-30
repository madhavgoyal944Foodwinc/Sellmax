import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getClientFromSession } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { client } = await getClientFromSession();

    const order = await db.order.findFirst({
      where: { id: params.id, clientId: client.id },
    });
    if (!order) return apiError('Not found', 404);

    const full = await db.client.findUnique({
      where: { id: client.id },
      select: {
        businessName: true, phone: true, email: true, address: true,
        city: true, state: true, logoUrl: true, gstNumber: true,
        website: { select: { subdomain: true, settings: true } },
      },
    });

    const wsSettings = (full?.website?.settings as Record<string, any>) ?? {};
    const invoiceGstPercent = wsSettings.invoiceGstPercent ?? 0; // 0 | 5 | 12 | 18 | 28

    return apiOk({ order, business: full, invoiceGstPercent });
  } catch {
    return apiError('Unauthorized', 401);
  }
}
