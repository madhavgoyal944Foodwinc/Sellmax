import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';
import { sendNewLeadEmail } from '@/lib/email';

const createSchema = z.object({
  name:    z.string().min(1).max(100),
  phone:   z.string().optional(),
  email:   z.string().email().optional(),
  message: z.string().optional(),
  source:  z.enum(['WEBSITE','META_ADS','GOOGLE_ADS','WHATSAPP','MANUAL','REFERRAL']).default('MANUAL'),
});

export async function GET(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') as any;
    const source = searchParams.get('source') as any;
    const page   = parseInt(searchParams.get('page') ?? '1', 10);
    const limit  = parseInt(searchParams.get('limit') ?? '50', 10);

    const where: any = { clientId: client.id };
    if (status) where.status = status;
    if (source) where.source = source;

    const [leads, total] = await Promise.all([
      db.lead.findMany({
        where, orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit, take: limit,
      }),
      db.lead.count({ where }),
    ]);

    return apiOk({ leads, total, page, pages: Math.ceil(total / limit) });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed to fetch leads', 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { client, session } = await getClientFromSession();
    const body = await req.json();
    const data = createSchema.parse(body);

    const lead = await db.lead.create({
      data: { clientId: client.id, ...data },
    });

    // Notify business owner by email (non-blocking)
    sendNewLeadEmail(session.user.email, client.businessName, data.name, data.source).catch(console.error);

    return apiOk({ lead }, 201);
  } catch (err: any) {
    if (err.name === 'ZodError') return apiError(err.errors[0]?.message, 400);
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed to create lead', 500);
  }
}
