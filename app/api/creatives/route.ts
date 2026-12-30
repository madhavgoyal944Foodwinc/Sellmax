import { NextRequest } from 'next/server';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') as any;
    const month  = searchParams.get('month');
    const year   = searchParams.get('year');

    const where: any = { clientId: client.id };
    if (status) where.status = status;
    if (month)  where.month  = parseInt(month, 10);
    if (year)   where.year   = parseInt(year, 10);

    const creatives = await db.creative.findMany({
      where, orderBy: { createdAt: 'desc' }, take: 50,
    });

    return apiOk({ creatives });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed to fetch creatives', 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const { type, platform, title, brief, deadline } = await req.json();

    if (!type || !brief?.trim()) return apiError('Type and brief are required', 400);

    const now = new Date();
    const creative = await db.creative.create({
      data: {
        clientId:     client.id,
        title:        title?.trim() || `${type} Request`,
        type:         type as any,
        platform:     platform ?? ['instagram', 'facebook'],
        status:       'GENERATING',
        isAiGenerated: false,
        aiPrompt:     brief.trim() + (deadline ? `\n\nDesired by: ${deadline}` : ''),
        month:        now.getMonth() + 1,
        year:         now.getFullYear(),
      },
    });

    return apiOk({ creative }, 201);
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed to create creative request', 500);
  }
}
