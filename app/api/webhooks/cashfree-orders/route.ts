import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyCashfreeWebhookSignature } from '@/lib/cashfree';
import { sendOrderConfirmationEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  const body      = await req.text();
  const timestamp = req.headers.get('x-webhook-timestamp') ?? '';
  const signature = req.headers.get('x-webhook-signature')  ?? '';

  if (!verifyCashfreeWebhookSignature(body, timestamp, signature)) {
    console.warn('[cashfree-orders webhook] invalid signature');
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let event: any;
  try { event = JSON.parse(body); } catch {
    return NextResponse.json({ error: 'Bad JSON' }, { status: 400 });
  }

  const type    = event.type as string;
  const data    = event.data ?? {};
  const orderData = data.order ?? {};
  const cfOrderId = orderData.cf_order_id as string | undefined;
  const payData = data.payment ?? {};
  const cfPayId = payData.cf_payment_id as string | undefined;

  try {
    if (type === 'PAYMENT_SUCCESS_WEBHOOK' && cfOrderId) {
      const order = await db.order.findUnique({ where: { cashfreeOrderId: String(cfOrderId) } });
      if (order && order.paymentStatus !== 'CAPTURED') {
        await db.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: 'CAPTURED',
            cashfreePayId: cfPayId ? String(cfPayId) : null,
            status: 'CONFIRMED',
          },
        });

        // Auto-add customer to contacts
        db.contact.upsert({
          where:  { clientId_phone: { clientId: order.clientId, phone: order.customerPhone } },
          update: { name: order.customerName },
          create: { clientId: order.clientId, name: order.customerName, phone: order.customerPhone, email: order.customerEmail ?? null, source: 'ORDER', tags: [] },
        }).catch(() => {});

        // Send confirmation email to client
        const client = await db.client.findUnique({
          where: { id: order.clientId },
          include: { user: { select: { email: true } } },
        });
        if (client?.user?.email) {
          sendOrderConfirmationEmail(
            client.user.email,
            client.businessName,
            order.orderNumber,
            order.customerName,
            order.customerPhone,
            order.total,
          ).catch(console.error);
        }
      }
    }

    if (type === 'PAYMENT_FAILED_WEBHOOK' && cfOrderId) {
      await db.order.updateMany({
        where: { cashfreeOrderId: String(cfOrderId), paymentStatus: 'PENDING' },
        data:  { paymentStatus: 'FAILED' },
      });
    }
  } catch (err) {
    console.error('[cashfree-orders webhook]', err);
  }

  return NextResponse.json({ received: true });
}
