import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get('filter') ?? 'upcoming'; // upcoming | today | all

    const now   = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd   = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

    const where: any = { scheduledFor: { not: null } };
    if (filter === 'today')    where.scheduledFor = { gte: todayStart, lte: todayEnd };
    if (filter === 'upcoming') where.scheduledFor = { gte: todayStart };

    const creatives = await db.creative.findMany({
      where,
      orderBy: { scheduledFor: 'asc' },
      take: 200,
      include: {
        client: {
          select: { id: true, businessName: true, businessSlug: true, logoUrl: true },
        },
      },
    });

    return apiOk({ creatives });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed to fetch schedule', 500);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const { id, action } = await req.json();

    if (!id) return apiError('id required', 400);

    let data: any = {};
    if (action === 'mark_posted') {
      data = { status: 'PUBLISHED', publishedAt: new Date() };
    } else if (action === 'unschedule') {
      data = { scheduledFor: null };
    } else {
      return apiError('Unknown action', 400);
    }

    const creative = await db.creative.update({
      where: { id },
      data,
      include: { client: { select: { businessName: true } } },
    });

    return apiOk({ creative });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Update failed', 500);
  }
}
