import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getClientFromSession } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';
import { z } from 'zod';

const createSchema = z.object({
  code:          z.string().min(3).max(20).toUpperCase().regex(/^[A-Z0-9]+$/, 'Only letters and numbers'),
  discountType:  z.enum(['PERCENT', 'FLAT']),
  discountValue: z.number().int().positive(),
  minOrderValue: z.number().int().min(0).default(0), // paise
  maxUses:       z.number().int().positive().optional().nullable(),
  validUntil:    z.string().optional().nullable(),
  isActive:      z.boolean().default(true),
});

export async function GET() {
  try {
    const { client } = await getClientFromSession();
    const coupons = await db.coupon.findMany({
      where: { clientId: client.id },
      orderBy: { createdAt: 'desc' },
    });
    return apiOk({ coupons });
  } catch {
    return apiError('Unauthorized', 401);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const body = createSchema.parse(await req.json());

    const coupon = await db.coupon.create({
      data: {
        clientId:      client.id,
        code:          body.code,
        discountType:  body.discountType,
        discountValue: body.discountValue,
        minOrderValue: body.minOrderValue,
        maxUses:       body.maxUses ?? null,
        validUntil:    body.validUntil ? new Date(body.validUntil) : null,
        isActive:      body.isActive,
      },
    });
    return apiOk({ coupon });
  } catch (e: any) {
    if (e.code === 'P2002') return apiError('Coupon code already exists', 400);
    if (e.name === 'ZodError') return apiError(e.errors?.[0]?.message ?? 'Invalid data', 400);
    return apiError(e.message ?? 'Failed', 500);
  }
}
