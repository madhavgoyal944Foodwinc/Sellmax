import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { apiOk, apiError } from '@/lib/utils';
import { z } from 'zod';

const schema = z.object({
  code:       z.string().toUpperCase(),
  orderTotal: z.number().int().positive(), // paise
});

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const website = await db.clientWebsite.findUnique({
      where: { subdomain: params.slug },
      select: { clientId: true, status: true },
    });
    if (!website || website.status === 'DRAFT') return apiError('Not found', 404);

    const { code, orderTotal } = schema.parse(await req.json());

    const coupon = await db.coupon.findUnique({
      where: { clientId_code: { clientId: website.clientId, code } },
    });

    if (!coupon || !coupon.isActive)              return apiError('Invalid coupon code', 400);
    if (coupon.validUntil && coupon.validUntil < new Date()) return apiError('Coupon has expired', 400);
    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) return apiError('Coupon has reached its usage limit', 400);
    if (orderTotal < coupon.minOrderValue)         return apiError(`Minimum order value is ₹${coupon.minOrderValue / 100}`, 400);

    let discountAmount: number;
    if (coupon.discountType === 'PERCENT') {
      discountAmount = Math.round(orderTotal * coupon.discountValue / 100);
    } else {
      discountAmount = Math.min(coupon.discountValue, orderTotal);
    }

    return apiOk({
      valid:          true,
      discountAmount,
      finalTotal:     orderTotal - discountAmount,
      discountType:   coupon.discountType,
      discountValue:  coupon.discountValue,
      couponId:       coupon.id,
    });
  } catch (e: any) {
    if (e.name === 'ZodError') return apiError('Invalid request', 400);
    return apiError(e.message ?? 'Failed', 500);
  }
}
