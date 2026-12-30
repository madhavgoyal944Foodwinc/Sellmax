import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

const patchSchema = z.object({
  name:              z.string().min(1).max(100).optional(),
  description:       z.string().max(500).optional().nullable(),
  price:             z.string().optional().nullable(),
  imageUrl:          z.string().optional().nullable(),
  isActive:          z.boolean().optional(),
  sortOrder:         z.number().int().optional(),
  stockQty:          z.number().int().min(0).optional().nullable(),
  lowStockThreshold: z.number().int().min(0).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { client } = await getClientFromSession();
    const body = await req.json();
    const data = patchSchema.parse(body);

    const product = await db.product.findFirst({
      where: { id: params.id, clientId: client.id },
    });
    if (!product) return apiError('Product not found', 404);

    const updated = await db.product.update({
      where: { id: params.id },
      data: {
        ...(data.name              !== undefined && { name: data.name }),
        ...(data.description       !== undefined && { description: data.description }),
        ...(data.price             !== undefined && { price: data.price ? parseFloat(data.price) : null }),
        ...(data.imageUrl          !== undefined && { imageUrl: data.imageUrl }),
        ...(data.isActive          !== undefined && { isActive: data.isActive }),
        ...(data.sortOrder         !== undefined && { sortOrder: data.sortOrder }),
        ...(data.stockQty          !== undefined && { stockQty: data.stockQty }),
        ...(data.lowStockThreshold !== undefined && { lowStockThreshold: data.lowStockThreshold }),
      },
    });

    return apiOk({ product: updated });
  } catch (err: any) {
    if (err.name === 'ZodError')      return apiError(err.errors[0]?.message, 400);
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Update failed', 500);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { client } = await getClientFromSession();

    const product = await db.product.findFirst({
      where: { id: params.id, clientId: client.id },
    });
    if (!product) return apiError('Product not found', 404);

    await db.product.delete({ where: { id: params.id } });
    return apiOk({ success: true });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Delete failed', 500);
  }
}
