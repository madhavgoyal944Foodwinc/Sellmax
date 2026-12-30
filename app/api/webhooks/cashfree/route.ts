import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyCashfreeWebhookSignature } from '@/lib/cashfree';

// Cashfree sends webhooks to this endpoint for all subscription lifecycle events.
// Configure this URL in your Cashfree Dashboard → Webhooks:
//   https://yourdomain.com/api/webhooks/cashfree

export async function POST(req: NextRequest) {
  const body      = await req.text();
  const timestamp = req.headers.get('x-webhook-timestamp') ?? '';
  const signature = req.headers.get('x-webhook-signature')  ?? '';

  if (!verifyCashfreeWebhookSignature(body, timestamp, signature)) {
    console.warn('[cashfree webhook] invalid signature');
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let event: any;
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: 'Bad JSON' }, { status: 400 });
  }

  const type       = event.type as string;
  const data       = event.data ?? {};
  const subData    = data.subscription ?? {};
  const subId      = subData.subscription_id as string | undefined;
  const cfStatus   = subData.subscription_status as string | undefined;

  try {
    // ── Subscription status transitions ───────────────────────────────────
    if (type === 'SUBSCRIPTION_STATUS_CHANGE' && subId) {
      const sub = await db.subscription.findFirst({
        where: { cashfreeSubscriptionId: subId },
      });

      if (sub) {
        const now       = new Date();
        const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());

        if (cfStatus === 'ACTIVE') {
          await db.subscription.update({
            where: { id: sub.id },
            data:  { status: 'ACTIVE', currentPeriodStart: now, currentPeriodEnd: nextMonth },
          });
        } else if (cfStatus === 'ON_HOLD') {
          await db.subscription.update({
            where: { id: sub.id },
            data:  { status: 'PAST_DUE' },
          });
        } else if (cfStatus === 'CANCELLED') {
          await db.subscription.update({
            where: { id: sub.id },
            data:  { status: 'CANCELLED', cancelledAt: new Date() },
          });
        } else if (cfStatus === 'AUTHORIZED') {
          // Mandate authorized but first payment not yet done — keep as TRIAL
          await db.subscription.update({
            where: { id: sub.id },
            data:  { status: 'TRIAL', currentPeriodStart: now, currentPeriodEnd: nextMonth },
          });
        }
      }
    }

    // ── Successful subscription payment ───────────────────────────────────
    if (
      (type === 'SUBSCRIPTION_PAYMENT_SUCCESS' || type === 'SUBSCRIPTION_NEW_PAYMENT') &&
      subId
    ) {
      const payData      = data.payment ?? {};
      const cfPaymentId  = payData.cf_payment_id as string | undefined;
      const payAmount    = payData.payment_amount as number | undefined; // in rupees

      const sub = await db.subscription.findFirst({
        where: { cashfreeSubscriptionId: subId },
      });

      if (sub && cfPaymentId) {
        const alreadyExists = await db.payment.findFirst({
          where: { cashfreePaymentId: cfPaymentId },
        });
        if (!alreadyExists) {
          await db.payment.create({
            data: {
              subscriptionId:   sub.id,
              clientId:         sub.clientId,
              cashfreePaymentId: cfPaymentId,
              amount:            Math.round((payAmount ?? 0) * 100), // convert to paise
              status:            'CAPTURED',
            },
          });
        }

        // Extend period by 1 month
        const now       = new Date();
        const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
        await db.subscription.update({
          where: { id: sub.id },
          data:  { status: 'ACTIVE', currentPeriodStart: now, currentPeriodEnd: nextMonth },
        });
      }
    }

    // ── Failed subscription payment ───────────────────────────────────────
    if (type === 'SUBSCRIPTION_PAYMENT_FAILED' && subId) {
      const sub = await db.subscription.findFirst({
        where: { cashfreeSubscriptionId: subId },
      });
      if (sub) {
        await db.subscription.update({
          where: { id: sub.id },
          data:  { status: 'PAST_DUE' },
        });
      }
    }
  } catch (err) {
    console.error('[cashfree webhook] processing error:', err);
    // Return 200 to prevent Cashfree from retrying a non-recoverable error
  }

  return NextResponse.json({ received: true });
}
