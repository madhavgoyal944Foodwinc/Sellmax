import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth, getClientFromSession } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';
import { z } from 'zod';

export async function GET() {
  try {
    const { client } = await getClientFromSession();
    const campaigns = await db.campaign.findMany({
      where: { clientId: client.id },
      orderBy: { createdAt: 'desc' },
    });
    return apiOk({ campaigns });
  } catch {
    return apiError('Unauthorized', 401);
  }
}

const CreateSchema = z.object({
  name:        z.string().min(1),
  objective:   z.string(),
  dailyBudget: z.number().int().positive(),
  startDate:   z.string().optional(),
  endDate:     z.string().optional(),
  targeting:   z.any().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body    = await req.json();

    if (session.user.role === 'CLIENT') {
      return apiError('Only admin can create campaigns', 403);
    }

    const data = CreateSchema.parse(body);
    const campaign = await db.campaign.create({
      data: {
        clientId:    body.clientId,
        name:        data.name,
        objective:   data.objective as any,
        status:      'DRAFT',
        dailyBudget: data.dailyBudget,
        startDate:   data.startDate ? new Date(data.startDate) : null,
        endDate:     data.endDate   ? new Date(data.endDate)   : null,
        targeting:   data.targeting ?? {},
      },
    });
    return apiOk({ campaign }, 201);
  } catch (e: any) {
    return apiError(e.message, 400);
  }
}
