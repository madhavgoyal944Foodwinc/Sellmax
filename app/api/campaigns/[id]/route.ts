import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth, getClientFromSession } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';
import { z } from 'zod';

const PatchSchema = z.object({
  status:      z.string().optional(),
  dailyBudget: z.number().int().positive().optional(),
  targeting:   z.any().optional(),
  impressions: z.number().int().optional(),
  clicks:      z.number().int().optional(),
  leads:       z.number().int().optional(),
  spend:       z.number().int().optional(),
  metaCampaignId: z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    const body    = await req.json();
    const data    = PatchSchema.parse(body);

    const campaign = await db.campaign.findUnique({ where: { id: params.id }, include: { client: true } });
    if (!campaign) return apiError('Not found', 404);

    if (session.user.role === 'CLIENT') {
      const { client } = await getClientFromSession();
      if (campaign.clientId !== client.id) return apiError('Forbidden', 403);
      // Client can pause/resume active campaigns, or approve a pending one
      const clientAllowed = ['ACTIVE', 'PAUSED'] as const;
      const isApproving = data.status === 'ACTIVE' && campaign.status === 'PENDING_APPROVAL';
      if (data.status && !isApproving && !clientAllowed.includes(data.status as any))
        return apiError('Not allowed', 403);
      const updated = await db.campaign.update({
        where: { id: params.id },
        data: { status: data.status as any },
      });
      return apiOk({ campaign: updated });
    }

    const updated = await db.campaign.update({
      where: { id: params.id },
      data: {
        ...(data.status      !== undefined && { status:         data.status as any }),
        ...(data.dailyBudget !== undefined && { dailyBudget:    data.dailyBudget }),
        ...(data.targeting   !== undefined && { targeting:      data.targeting }),
        ...(data.impressions !== undefined && { impressions:    data.impressions }),
        ...(data.clicks      !== undefined && { clicks:         data.clicks }),
        ...(data.leads       !== undefined && { leads:          data.leads }),
        ...(data.spend       !== undefined && { spend:          data.spend }),
        ...(data.metaCampaignId !== undefined && { metaCampaignId: data.metaCampaignId }),
      },
    });
    return apiOk({ campaign: updated });
  } catch (e: any) {
    return apiError(e.message, 400);
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    if (session.user.role === 'CLIENT') return apiError('Forbidden', 403);
    await db.campaign.delete({ where: { id: params.id } });
    return apiOk({ success: true });
  } catch {
    return apiError('Unauthorized', 401);
  }
}
