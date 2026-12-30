import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { apiError, apiOk } from '@/lib/utils';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin();
    const ticket = await db.supportTicket.findUnique({
      where: { id: params.id },
      include: {
        client: { select: { businessName: true, city: true, businessSlug: true } },
        messages: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!ticket) return apiError('Not found', 404);
    return apiOk(ticket);
  } catch (e: any) {
    return apiError(e.message);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin();
    const { status, priority } = await req.json();

    const data: any = { updatedAt: new Date() };
    if (status) {
      data.status = status;
      if (status === 'RESOLVED') data.resolvedAt = new Date();
      if (status === 'CLOSED')   data.closedAt   = new Date();
    }
    if (priority) data.priority = priority;

    const ticket = await db.supportTicket.update({ where: { id: params.id }, data });
    return apiOk(ticket);
  } catch (e: any) {
    return apiError(e.message);
  }
}
