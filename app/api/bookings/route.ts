import { NextRequest } from 'next/server';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') as any;
    const from   = searchParams.get('from');
    const to     = searchParams.get('to');

    const where: any = { clientId: client.id };
    if (status) where.status = status;
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to)   where.date.lte = new Date(to + 'T23:59:59');
    }

    const bookings = await db.booking.findMany({
      where,
      orderBy: [{ date: 'asc' }, { timeSlot: 'asc' }],
      take: 200,
    });

    return apiOk({ bookings });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed to fetch bookings', 500);
  }
}
