import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyCashfreeWebhookSignature } from '@/lib/cashfree';
import { sendNewBookingEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  const body      = await req.text();
  const timestamp = req.headers.get('x-webhook-timestamp') ?? '';
  const signature = req.headers.get('x-webhook-signature')  ?? '';

  if (!verifyCashfreeWebhookSignature(body, timestamp, signature)) {
    console.warn('[cashfree-bookings webhook] invalid signature');
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let event: any;
  try { event = JSON.parse(body); } catch {
    return NextResponse.json({ error: 'Bad JSON' }, { status: 400 });
  }

  const type      = event.type as string;
  const data      = event.data ?? {};
  const orderData = data.order ?? {};
  const cfOrderId = orderData.cf_order_id as string | undefined;
  const payData   = data.payment ?? {};
  const cfPayId   = payData.cf_payment_id as string | undefined;

  try {
    if (type === 'PAYMENT_SUCCESS_WEBHOOK' && cfOrderId) {
      const booking = await db.booking.findUnique({
        where:   { cashfreeOrderId: String(cfOrderId) },
        include: {
          client: {
            include: { user: { select: { email: true } } },
          },
        },
      });
      if (booking && booking.paymentStatus !== 'CAPTURED') {
        await db.booking.update({
          where: { id: booking.id },
          data: {
            paymentStatus: 'CAPTURED',
            cashfreePayId: cfPayId ? String(cfPayId) : null,
            status:        'CONFIRMED',
          },
        });

        // Auto-add customer as contact
        db.contact.upsert({
          where:  { clientId_phone: { clientId: booking.clientId, phone: booking.phone } },
          update: { name: booking.name },
          create: { clientId: booking.clientId, name: booking.name, phone: booking.phone, email: booking.email ?? null, source: 'BOOKING', tags: [] },
        }).catch(() => {});

        // Notify business owner
        const dateLabel = booking.date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
        sendNewBookingEmail(
          booking.client.user.email,
          booking.client.businessName,
          booking.name,
          booking.phone,
          booking.service,
          dateLabel,
          booking.timeSlot,
        ).catch(console.error);
      }
    }

    if (type === 'PAYMENT_FAILED_WEBHOOK' && cfOrderId) {
      await db.booking.updateMany({
        where: { cashfreeOrderId: String(cfOrderId), paymentStatus: 'PENDING' },
        data:  { paymentStatus: 'FAILED' },
      });
    }
  } catch (err) {
    console.error('[cashfree-bookings webhook]', err);
  }

  return NextResponse.json({ received: true });
}
