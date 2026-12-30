import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { apiError, apiOk } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const status   = searchParams.get('status') ?? undefined;
    const clientId = searchParams.get('clientId') ?? undefined;
    const category = searchParams.get('category') ?? undefined;

    const tickets = await db.supportTicket.findMany({
      where: {
        ...(status   ? { status:   status   as any } : {}),
        ...(clientId ? { clientId }                 : {}),
        ...(category ? { category: category as any } : {}),
      },
      include: {
        client: { select: { businessName: true, city: true } },
        messages: { orderBy: { createdAt: 'asc' } },
        _count: { select: { messages: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return apiOk(tickets);
  } catch (e: any) {
    return apiError(e.message);
  }
}
