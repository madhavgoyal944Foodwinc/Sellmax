import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

const Schema = z.object({
  clientId: z.string(),
  notes:    z.string(),
});

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { clientId, notes } = Schema.parse(body);

    const client = await db.client.update({
      where: { id: clientId },
      data:  { notes: notes.trim() || null },
      select: { id: true, notes: true },
    });

    return apiOk({ client });
  } catch (err: any) {
    if (err.name === 'ZodError')     return apiError('Invalid input', 400);
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Failed to update notes', 500);
  }
}
