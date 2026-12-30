import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAuth, getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';
import { sendCreativeReadyEmail } from '@/lib/email';

const patchSchema = z.object({
  action:         z.enum(['approve', 'reject', 'publish', 'schedule', 'unschedule']),
  rejectedReason: z.string().optional(),
  reason:         z.string().optional(),
  scheduledFor:   z.string().datetime().optional(),
  platforms:      z.array(z.string()).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth();
    const body    = await req.json();
    const { action, rejectedReason, reason, scheduledFor, platforms } = patchSchema.parse(body);
    const rejectMsg = rejectedReason ?? reason;

    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(session.user.role as string);

    const creative = isAdmin
      ? await db.creative.findUnique({ where: { id: params.id }, include: { client: { include: { user: true } } } })
      : await db.creative.findFirst({
          where: { id: params.id, client: { userId: session.user.id } },
          include: { client: { include: { user: true } } },
        });

    if (!creative) return apiError('Creative not found', 404);

    if (!isAdmin && action === 'publish') return apiError('Forbidden', 403);

    // Clients can only approve/reject PENDING_APPROVAL; schedule/unschedule APPROVED
    if (!isAdmin && action !== 'schedule' && action !== 'unschedule' && creative.status !== 'PENDING_APPROVAL')
      return apiError('Creative is not pending approval', 400);
    if (!isAdmin && (action === 'schedule' || action === 'unschedule') && creative.status !== 'APPROVED')
      return apiError('Only approved creatives can be scheduled', 400);

    let data: any = {};
    if (action === 'approve')    data = { status: 'APPROVED', approvedAt: new Date() };
    if (action === 'reject')     data = { status: 'REJECTED', rejectedReason: rejectMsg };
    if (action === 'publish')    data = { status: 'PUBLISHED' };
    if (action === 'schedule')   data = { scheduledFor: scheduledFor ? new Date(scheduledFor) : null, ...(platforms ? { platform: platforms } : {}) };
    if (action === 'unschedule') data = { scheduledFor: null };

    const updated = await db.creative.update({ where: { id: params.id }, data });

    // Notify client when admin marks a creative ready for their approval
    if (action === 'approve' && creative.client?.user?.email) {
      await sendCreativeReadyEmail(
        creative.client.user.email,
        creative.client.businessName,
        1,
      ).catch(() => {});
    }

    return apiOk({ creative: updated });
  } catch (err: any) {
    if (err.name === 'ZodError')      return apiError('Invalid action', 400);
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Update failed', 500);
  }
}
