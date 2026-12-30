import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getClientFromSession, getSession } from '@/lib/auth';
import { apiError, apiOk } from '@/lib/utils';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getSession();
    if (!session) return apiError('Unauthorized', 401);

    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(session.user?.role as string);
    const { content } = await req.json();

    if (!content?.trim()) return apiError('Message content is required', 400);

    // If client, verify ownership
    if (!isAdmin) {
      const { client } = await getClientFromSession();
      const ticket = await db.supportTicket.findFirst({
        where: { id: params.id, clientId: client.id },
      });
      if (!ticket) return apiError('Not found', 404);

      const [message] = await db.$transaction([
        db.ticketMessage.create({
          data: {
            ticketId: params.id,
            content: content.trim(),
            isAdmin: false,
            authorName: client.businessName,
          },
        }),
        db.supportTicket.update({
          where: { id: params.id },
          data: { status: 'OPEN', updatedAt: new Date() },
        }),
      ]);
      return apiOk(message, 201);
    }

    // Admin reply
    const ticket = await db.supportTicket.findUnique({ where: { id: params.id } });
    if (!ticket) return apiError('Not found', 404);

    const [message] = await db.$transaction([
      db.ticketMessage.create({
        data: {
          ticketId: params.id,
          content: content.trim(),
          isAdmin: true,
          authorName: 'Support Team',
        },
      }),
      db.supportTicket.update({
        where: { id: params.id },
        data: { status: 'WAITING_CLIENT', updatedAt: new Date() },
      }),
    ]);
    return apiOk(message, 201);
  } catch (e: any) {
    return apiError(e.message);
  }
}
