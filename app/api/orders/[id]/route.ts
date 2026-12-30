import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getClientFromSession } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';
import { z } from 'zod';

const patchSchema = z.object({
  status: z.enum(['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED']).optional(),
  notes:  z.string().max(1000).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { client } = await getClientFromSession();
    const order = await db.order.findFirst({ where: { id: params.id, clientId: client.id } });
    if (!order) return apiError('Not found', 404);

    const body = patchSchema.parse(await req.json());
    const updated = await db.order.update({
      where: { id: params.id },
      data: {
        ...(body.status !== undefined && { status: body.status }),
        ...(body.notes  !== undefined && { notes:  body.notes }),
      },
    });
    return apiOk({ order: updated });
  } catch (e: any) {
    if (e.name === 'ZodError') return apiError('Invalid data', 400);
    return apiError('Unauthorized', 401);
  }
}
