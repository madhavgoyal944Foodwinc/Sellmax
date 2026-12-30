import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getClientFromSession } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';
import { z } from 'zod';

const patchSchema = z.object({
  isActive:      z.boolean().optional(),
  maxUses:       z.number().int().positive().optional().nullable(),
  validUntil:    z.string().optional().nullable(),
  discountValue: z.number().int().positive().optional(),
  minOrderValue: z.number().int().min(0).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { client } = await getClientFromSession();
    const coupon = await db.coupon.findFirst({ where: { id: params.id, clientId: client.id } });
    if (!coupon) return apiError('Not found', 404);

    const body = patchSchema.parse(await req.json());
    const updated = await db.coupon.update({
      where: { id: params.id },
      data: {
        ...(body.isActive      !== undefined && { isActive: body.isActive }),
        ...(body.maxUses       !== undefined && { maxUses: body.maxUses }),
        ...(body.validUntil    !== undefined && { validUntil: body.validUntil ? new Date(body.validUntil) : null }),
        ...(body.discountValue !== undefined && { discountValue: body.discountValue }),
        ...(body.minOrderValue !== undefined && { minOrderValue: body.minOrderValue }),
      },
    });
    return apiOk({ coupon: updated });
  } catch (e: any) {
    if (e.name === 'ZodError') return apiError('Invalid data', 400);
    return apiError('Unauthorized', 401);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { client } = await getClientFromSession();
    const coupon = await db.coupon.findFirst({ where: { id: params.id, clientId: client.id } });
    if (!coupon) return apiError('Not found', 404);
    await db.coupon.delete({ where: { id: params.id } });
    return apiOk({ deleted: true });
  } catch {
    return apiError('Unauthorized', 401);
  }
}
