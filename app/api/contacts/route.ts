import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getClientFromSession } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';
import { z } from 'zod';

const createSchema = z.object({
  name:  z.string().min(1).max(100),
  phone: z.string().min(10).max(15),
  email: z.string().email().optional().or(z.literal('')),
  tags:  z.array(z.string()).default([]),
  notes: z.string().max(500).optional(),
  source: z.enum(['MANUAL','LEAD','BOOKING','ORDER','IMPORT']).default('MANUAL'),
});

export async function GET(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const { searchParams } = new URL(req.url);
    const q    = searchParams.get('q') ?? '';
    const tag  = searchParams.get('tag') ?? '';
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const take = 50;
    const skip = (page - 1) * take;

    const where: any = { clientId: client.id };
    if (q)   where.OR = [{ name: { contains: q, mode: 'insensitive' } }, { phone: { contains: q } }, { email: { contains: q, mode: 'insensitive' } }];
    if (tag) where.tags = { has: tag };

    const [contacts, total] = await Promise.all([
      db.contact.findMany({ where, orderBy: { createdAt: 'desc' }, take, skip }),
      db.contact.count({ where }),
    ]);

    // All unique tags for filter UI
    const allContacts = await db.contact.findMany({ where: { clientId: client.id }, select: { tags: true } });
    const allTags = Array.from(new Set(allContacts.flatMap(c => c.tags))).sort();

    return apiOk({ contacts, total, page, pages: Math.ceil(total / take), allTags });
  } catch {
    return apiError('Unauthorized', 401);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const body = createSchema.parse(await req.json());

    const contact = await db.contact.upsert({
      where:  { clientId_phone: { clientId: client.id, phone: body.phone } },
      update: {
        name:  body.name,
        email: body.email || null,
        tags:  body.tags,
        notes: body.notes || null,
      },
      create: {
        clientId: client.id,
        name:     body.name,
        phone:    body.phone,
        email:    body.email || null,
        tags:     body.tags,
        notes:    body.notes || null,
        source:   body.source,
      },
    });
    return apiOk({ contact });
  } catch (e: any) {
    if (e.name === 'ZodError') return apiError(e.errors?.[0]?.message ?? 'Invalid data', 400);
    return apiError(e.message ?? 'Failed', 500);
  }
}
