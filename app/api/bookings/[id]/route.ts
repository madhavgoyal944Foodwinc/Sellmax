import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';
import { sendReviewNudgeEmail } from '@/lib/email';

const schema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW']).optional(),
  notes:  z.string().max(500).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { client } = await getClientFromSession();
    const body = schema.parse(await req.json());

    const booking = await db.booking.findFirst({
      where: { id: params.id, clientId: client.id },
    });
    if (!booking) return apiError('Booking not found', 404);

    const updated = await db.booking.update({
      where: { id: params.id },
      data:  { ...body },
    });

    // When marking complete, nudge client to request a Google review
    if (body.status === 'COMPLETED' && booking.status !== 'COMPLETED') {
      const fullClient = await db.client.findUnique({
        where:   { id: client.id },
        include: { user: { select: { email: true } } },
      });
      if (fullClient) {
        sendReviewNudgeEmail(
          fullClient.user.email,
          fullClient.businessName,
          booking.name,
          booking.phone,
          fullClient.googleMapsUrl ?? null,
        ).catch(console.error);
      }
    }

    return apiOk({ booking: updated });
  } catch (err: any) {
    if (err.name === 'ZodError')      return apiError('Invalid data', 400);
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Update failed', 500);
  }
}
