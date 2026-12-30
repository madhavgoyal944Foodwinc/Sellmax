import { NextRequest } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { apiOk, apiError } from '@/lib/utils';
import { sendNewBookingEmail } from '@/lib/email';
import { createCashfreeOrder, CF_PG_CHECKOUT_URL } from '@/lib/cashfree';
import { rateLimit, getClientIp } from '@/lib/ratelimit';

const schema = z.object({
  name:     z.string().min(1).max(100),
  phone:    z.string().min(6).max(20),
  email:    z.string().email().optional().or(z.literal('')),
  service:  z.string().max(200).optional(),
  date:     z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeSlot: z.string().min(1).max(100),
  notes:    z.string().max(500).optional(),
});

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const ip = getClientIp(req);
    const rl = await rateLimit(`booking:${ip}`, 3, 60);
    if (!rl.success) return apiError('Too many requests. Please wait a moment.', 429);

    const body = schema.parse(await req.json());

    const website = await db.clientWebsite.findUnique({
      where:   { subdomain: params.slug },
      include: {
        client: {
          include: { user: { select: { email: true } } },
        },
      },
    });
    if (!website || website.status === 'DRAFT') return apiError('Not found', 404);

    const { client }  = website;
    const wsSettings  = (website.settings as Record<string, any>) ?? {};
    const paymentMode = (wsSettings.bookingPaymentMode  as string) ?? 'NONE';
    const advanceAmt  = (wsSettings.bookingAdvanceAmount as number) ?? 0;

    const needsPayment = (paymentMode === 'ADVANCE' || paymentMode === 'FULL') && advanceAmt > 0;

    // Build booking record
    const appointmentDate = new Date(body.date + 'T00:00:00');

    const booking = await db.booking.create({
      data: {
        clientId:     client.id,
        name:         body.name,
        phone:        body.phone,
        email:        body.email || null,
        service:      body.service || null,
        date:         appointmentDate,
        timeSlot:     body.timeSlot,
        notes:        body.notes || null,
        paymentStatus: needsPayment ? 'PENDING' : 'NOT_REQUIRED',
        paymentAmount: needsPayment ? advanceAmt : 0,
      },
    });

    if (!needsPayment) {
      // No payment — notify business owner and return success
      sendNewBookingEmail(
        client.user.email,
        client.businessName,
        body.name,
        body.phone,
        body.service ?? null,
        new Date(body.date + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
        body.timeSlot,
      ).catch(console.error);

      return apiOk({ bookingId: booking.id, requiresPayment: false }, 201);
    }

    // Payment required — create Cashfree order
    const cfOrderId  = `BK${booking.id.slice(-12).toUpperCase()}`;
    const appUrl     = process.env.NEXT_PUBLIC_APP_URL ?? 'https://app.growthmark.in';
    const baseUrl    = process.env.NEXT_PUBLIC_SITE_BASE_URL ?? 'https://growthmark.in';
    const phone10    = body.phone.replace(/\D/g, '').slice(-10);
    const dateLabel  = new Date(body.date + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

    const cfSession = await createCashfreeOrder({
      orderId:      cfOrderId,
      amountRupees: advanceAmt / 100,
      customer: {
        id:    `bk_${phone10}`,
        name:  body.name,
        phone: body.phone,
        email: body.email || `${phone10}@noemail.in`,
      },
      returnUrl: `${baseUrl}/sites/${params.slug}/booking-confirmed?bookingId=${booking.id}`,
      notifyUrl: `${appUrl}/api/webhooks/cashfree-bookings`,
      note:      `Booking at ${client.businessName} — ${dateLabel} ${body.timeSlot}`,
    });

    // Store Cashfree order ID on the booking
    await db.booking.update({
      where: { id: booking.id },
      data:  { cashfreeOrderId: cfSession.cf_order_id },
    });

    return apiOk({
      bookingId:        booking.id,
      requiresPayment:  true,
      checkoutUrl:      `${CF_PG_CHECKOUT_URL}/${cfSession.payment_session_id}`,
    }, 201);
  } catch (err: any) {
    if (err.name === 'ZodError') return apiError(err.errors[0]?.message ?? 'Invalid data', 400);
    console.error('[sites/booking]', err);
    return apiError('Failed to submit booking', 500);
  }
}
