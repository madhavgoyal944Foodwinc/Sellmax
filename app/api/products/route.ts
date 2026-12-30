import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

const createSchema = z.object({
  name:              z.string().min(1).max(100),
  description:       z.string().max(500).optional().nullable(),
  price:             z.string().optional().nullable(),
  imageUrl:          z.string().url().optional().nullable().or(z.literal('')),
  stockQty:          z.number().int().min(0).optional().nullable(),
  lowStockThreshold: z.number().int().min(0).default(5).optional(),
});

export async function GET() {
  try {
    const { client } = await getClientFromSession();
    const products = await db.product.findMany({
      where:   { clientId: client.id },
      orderBy: { sortOrder: 'asc' },
    });
    return apiOk({ products });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed to fetch products', 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const body = await req.json();
    const data = createSchema.parse(body);

    const last = await db.product.findFirst({
      where:   { clientId: client.id },
      orderBy: { sortOrder: 'desc' },
      select:  { sortOrder: true },
    });

    const product = await db.product.create({
      data: {
        clientId:          client.id,
        name:              data.name,
        description:       data.description ?? null,
        price:             data.price ? parseFloat(data.price) : null,
        imageUrl:          data.imageUrl || null,
        sortOrder:         (last?.sortOrder ?? -1) + 1,
        stockQty:          data.stockQty ?? null,
        lowStockThreshold: data.lowStockThreshold ?? 5,
      },
    });

    return apiOk({ product }, 201);
  } catch (err: any) {
    if (err.name === 'ZodError')      return apiError(err.errors[0]?.message, 400);
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed to create product', 500);
  }
}
