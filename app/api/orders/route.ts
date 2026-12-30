import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getClientFromSession } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const { searchParams } = new URL(req.url);
    const page   = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const status = searchParams.get('status') ?? undefined;
    const take   = 20;
    const skip   = (page - 1) * take;

    const where = {
      clientId: client.id,
      ...(status ? { status: status as any } : {}),
    };

    const [orders, total] = await Promise.all([
      db.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take,
        skip,
      }),
      db.order.count({ where }),
    ]);

    return apiOk({ orders, total, page, pages: Math.ceil(total / take) });
  } catch {
    return apiError('Unauthorized', 401);
  }
}
