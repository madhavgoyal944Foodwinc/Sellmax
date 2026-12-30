import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

const updateSchema = z.object({
  status:    z.string().optional(),
  notes:     z.string().optional(),
  followUpAt: z.string().optional(),
  assignedTo: z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { client } = await getClientFromSession();
    const body = await req.json();
    const data = updateSchema.parse(body);

    const lead = await db.lead.findFirst({
      where: { id: params.id, clientId: client.id },
    });
    if (!lead) return apiError('Lead not found', 404);

    const updates: any = {};
    if (data.status)    updates.status    = data.status;
    if (data.notes !== undefined) updates.notes = data.notes;
    if (data.followUpAt) updates.followUpAt = new Date(data.followUpAt);
    if (data.status === 'CONVERTED') updates.convertedAt = new Date();

    const updated = await db.lead.update({ where: { id: params.id }, data: updates });
    return apiOk({ lead: updated });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Update failed', 500);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { client } = await getClientFromSession();
    const lead = await db.lead.findFirst({ where: { id: params.id, clientId: client.id } });
    if (!lead) return apiError('Lead not found', 404);
    await db.lead.delete({ where: { id: params.id } });
    return apiOk({ message: 'Lead deleted' });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Delete failed', 500);
  }
}
