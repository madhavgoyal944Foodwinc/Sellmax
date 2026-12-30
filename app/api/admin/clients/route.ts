import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';
import { z } from 'zod';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') ?? '';
    const plan   = searchParams.get('plan')   ?? '';
    const status = searchParams.get('status') ?? '';
    const page   = parseInt(searchParams.get('page') ?? '1', 10);
    const take   = 50;

    const where: any = {};
    if (search) {
      where.OR = [
        { businessName: { contains: search, mode: 'insensitive' } },
        { city:         { contains: search, mode: 'insensitive' } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }
    if (plan || status) {
      where.subscription = {};
      if (plan)   where.subscription.plan   = plan;
      if (status) where.subscription.status = status;
    }

    const [clients, total] = await Promise.all([
      db.client.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * take,
        take,
        include: {
          user:         { select: { email: true, lastLoginAt: true, createdAt: true } },
          subscription: { select: { plan: true, status: true, currentPeriodEnd: true } },
          _count:       { select: { leads: true, creatives: true, campaigns: true } },
        },
      }),
      db.client.count({ where }),
    ]);

    return apiOk({ clients, total, page, pages: Math.ceil(total / take) });
  } catch {
    return apiError('Unauthorized', 401);
  }
}

const UpdateSchema = z.object({
  clientId:       z.string(),
  // Subscription fields
  plan:           z.string().optional(),
  status:         z.string().optional(),
  // Client profile fields
  onboardingDone: z.boolean().optional(),
  businessName:   z.string().min(2).max(100).optional(),
  phone:          z.string().optional(),
  city:           z.string().optional(),
  state:          z.string().optional(),
  description:    z.string().optional(),
  usp:            z.string().optional(),
  targetAudience: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { clientId, plan, status, onboardingDone, ...clientFields } = UpdateSchema.parse(body);

    const ops: Promise<unknown>[] = [];

    if (plan || status) {
      ops.push(
        db.subscription.updateMany({
          where: { clientId },
          data: {
            ...(plan   && { plan:   plan   as any }),
            ...(status && { status: status as any }),
          },
        })
      );
    }

    const hasClientFields =
      onboardingDone !== undefined ||
      Object.values(clientFields).some(v => v !== undefined);

    if (hasClientFields) {
      ops.push(
        db.client.update({
          where: { id: clientId },
          data: {
            ...(onboardingDone !== undefined && { onboardingDone }),
            ...clientFields,
          },
        })
      );
    }

    await Promise.all(ops);
    return apiOk({ success: true });
  } catch (e: any) {
    if (e.name === 'ZodError') return apiError(e.errors[0]?.message, 400);
    return apiError(e.message, 400);
  }
}
