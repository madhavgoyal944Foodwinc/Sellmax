import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';
import { getCashfreeSubscription, PLAN_CONFIG, type PlanKey } from '@/lib/cashfree';
import { sendSubscriptionConfirmEmail } from '@/lib/email';

const schema = z.object({
  subscriptionId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const { client, session } = await getClientFromSession();
    const { subscriptionId } = schema.parse(await req.json());

    // Confirm this subscription belongs to this client
    const sub = await db.subscription.findUnique({ where: { clientId: client.id } });
    if (!sub || sub.cashfreeSubscriptionId !== subscriptionId) {
      return apiError('Subscription mismatch', 400);
    }

    // Pull live status from Cashfree
    const cfSub = await getCashfreeSubscription(subscriptionId);
    const cfStatus = cfSub.subscription_status;

    const now       = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());

    if (cfStatus === 'ACTIVE') {
      // First payment successful — full activation
      const prevStatus = sub.status;
      await db.subscription.update({
        where: { clientId: client.id },
        data: {
          status:             'ACTIVE',
          currentPeriodStart: now,
          currentPeriodEnd:   nextMonth,
        },
      });

      // Credit referrer ₹500 (50000 paise) on first activation only
      if (prevStatus !== 'ACTIVE' && client.referredByCode) {
        db.client.updateMany({
          where: { referralCode: client.referredByCode },
          data:  { walletCredits: { increment: 50000 } },
        }).catch(console.error);
      }

      const cfg = PLAN_CONFIG[sub.plan as PlanKey];
      sendSubscriptionConfirmEmail(
        session.user.email,
        session.user.name ?? client.businessName,
        cfg.name,
        `₹${cfg.priceMonthly / 100}`,
      ).catch(console.error);

      return apiOk({ status: 'ACTIVE', activated: true });
    }

    if (cfStatus === 'AUTHORIZED') {
      // Mandate set up, waiting for first payment (may take a few minutes)
      await db.subscription.update({
        where: { clientId: client.id },
        data: {
          status:             'TRIAL',
          currentPeriodStart: now,
          currentPeriodEnd:   nextMonth,
        },
      });
      return apiOk({ status: 'AUTHORIZED', activated: false, message: 'Mandate authorized — subscription activates on first payment.' });
    }

    // Any other status (INITIALIZED, ON_HOLD, etc.) — not yet usable
    return apiOk({ status: cfStatus, activated: false, message: 'Authorization not complete yet.' });
  } catch (err: any) {
    if (err.name === 'ZodError')      return apiError('Invalid request', 400);
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    console.error('[subscription verify]', err);
    return apiError('Verification failed', 500);
  }
}
