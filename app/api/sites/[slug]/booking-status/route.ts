import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { apiOk, apiError } from '@/lib/utils';

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { searchParams } = new URL(req.url);
    const bookingId = searchParams.get('bookingId');
    if (!bookingId) return apiError('Missing bookingId', 400);

    const website = await db.clientWebsite.findUnique({ where: { subdomain: params.slug } });
    if (!website) return apiError('Not found', 404);

    const booking = await db.booking.findFirst({
      where: { id: bookingId, clientId: website.clientId },
      select: { name: true, phone: true, service: true, date: true, timeSlot: true, paymentStatus: true, paymentAmount: true },
    });
    if (!booking) return apiError('Not found', 404);

    return apiOk({ booking });
  } catch {
    return apiError('Failed', 500);
  }
}
