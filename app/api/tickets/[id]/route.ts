import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getClientFromSession } from '@/lib/auth';
import { apiError, apiOk } from '@/lib/utils';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { client } = await getClientFromSession();
    const ticket = await db.supportTicket.findFirst({
      where: { id: params.id, clientId: client.id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    if (!ticket) return apiError('Not found', 404);
    return apiOk(ticket);
  } catch (e: any) {
    return apiError(e.message);
  }
}
