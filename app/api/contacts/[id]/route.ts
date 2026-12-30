import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getClientFromSession } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';
import { z } from 'zod';

const patchSchema = z.object({
  name:           z.string().min(1).max(100).optional(),
  email:          z.string().email().optional().or(z.literal('')),
  tags:           z.array(z.string()).optional(),
  notes:          z.string().max(500).optional(),
  lastContactedAt: z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { client } = await getClientFromSession();
    const contact = await db.contact.findFirst({ where: { id: params.id, clientId: client.id } });
    if (!contact) return apiError('Not found', 404);

    const body = patchSchema.parse(await req.json());
    const updated = await db.contact.update({
      where: { id: params.id },
      data: {
        ...(body.name            !== undefined && { name: body.name }),
        ...(body.email           !== undefined && { email: body.email || null }),
        ...(body.tags            !== undefined && { tags: body.tags }),
        ...(body.notes           !== undefined && { notes: body.notes || null }),
        ...(body.lastContactedAt !== undefined && { lastContactedAt: new Date(body.lastContactedAt) }),
      },
    });
    return apiOk({ contact: updated });
  } catch (e: any) {
    if (e.name === 'ZodError') return apiError('Invalid data', 400);
    return apiError('Unauthorized', 401);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { client } = await getClientFromSession();
    const contact = await db.contact.findFirst({ where: { id: params.id, clientId: client.id } });
    if (!contact) return apiError('Not found', 404);
    await db.contact.delete({ where: { id: params.id } });
    return apiOk({ deleted: true });
  } catch {
    return apiError('Unauthorized', 401);
  }
}
