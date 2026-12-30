import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getClientFromSession } from '@/lib/auth';
import { apiError, apiOk } from '@/lib/utils';

export async function GET() {
  try {
    const { client } = await getClientFromSession();
    const tickets = await db.supportTicket.findMany({
      where: { clientId: client.id },
      include: {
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

export async function POST(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const { title, description, category, priority } = await req.json();

    if (!title?.trim() || !description?.trim()) {
      return apiError('Title and description are required', 400);
    }

    // Auto-increment ticket number
    const count = await db.supportTicket.count();
    const ticketNumber = `TKT-${String(count + 1).padStart(4, '0')}`;

    const ticket = await db.supportTicket.create({
      data: {
        clientId: client.id,
        ticketNumber,
        title: title.trim(),
        description: description.trim(),
        category: category ?? 'GENERAL',
        priority: priority ?? 'MEDIUM',
        messages: {
          create: {
            content: description.trim(),
            isAdmin: false,
            authorName: client.businessName,
          },
        },
      },
      include: { messages: true },
    });

    return apiOk(ticket, 201);
  } catch (e: any) {
    return apiError(e.message);
  }
}
