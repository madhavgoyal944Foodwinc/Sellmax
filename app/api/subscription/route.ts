import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';
import {
  createCashfreeSubscription,
  cancelCashfreeSubscription,
  PLAN_CONFIG,
  type PlanKey,
} from '@/lib/cashfree';

export async function GET() {
  try {
    const { client } = await getClientFromSession();
    const sub = await db.subscription.findUnique({
      where: { clientId: client.id },
      include: {
        payments: { orderBy: { createdAt: 'desc' }, take: 10 },
      },
    });
    return apiOk({ subscription: sub });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed', 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { client, session } = await getClientFromSession();
    const { plan } = z
      .object({ plan: z.enum(['STARTER', 'GROWTH', 'PROFESSIONAL']) })
      .parse(await req.json());

    const cfg = PLAN_CONFIG[plan as PlanKey];

    // Build a stable, unique subscription ID for this client + plan attempt
    const subscriptionId = `GM${client.id.slice(-8).toUpperCase()}${Date.now()}`;

    // Return URL: user is redirected here after Cashfree authorization
    const returnUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?cf_sub=${subscriptionId}`;

    const cfSub = await createCashfreeSubscription(
      plan as PlanKey,
      {
        id:    client.id,
        email: session.user.email,
        phone: client.phone ?? '9999999999',
        name:  session.user.name ?? client.businessName,
      },
      subscriptionId,
      returnUrl,
    );

    // Persist the subscription ID immediately so the webhook can look it up
    await db.subscription.update({
      where: { clientId: client.id },
      data: {
        plan:                    plan as any,
        cashfreeSubscriptionId:  cfSub.subscription_id,
        status:                  'TRIAL', // moves to ACTIVE via webhook or verify
        creativesPerMonth:       cfg.creativesPerMonth,
        videosPerMonth:          cfg.videosPerMonth,
        hasMetaAds:              cfg.hasMetaAds,
        hasLeadDashboard:        cfg.hasLeadDashboard,
        hasCampaignOptimisation: cfg.hasCampaignOptimisation,
        hasPrioritySupport:      cfg.hasPrioritySupport,
      },
    });

    return apiOk({ authLink: cfSub.auth_link, subscriptionId: cfSub.subscription_id });
  } catch (err: any) {
    if (err.name === 'ZodError')      return apiError('Invalid plan', 400);
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    console.error('[subscription POST]', err);
    return apiError(err.message ?? 'Failed to create subscription', 500);
  }
}

export async function DELETE() {
  try {
    const { client } = await getClientFromSession();
    const sub = await db.subscription.findUnique({ where: { clientId: client.id } });
    if (!sub) return apiError('No active subscription', 404);

    if (sub.cashfreeSubscriptionId) {
      await cancelCashfreeSubscription(sub.cashfreeSubscriptionId).catch(console.error);
    }

    await db.subscription.update({
      where: { clientId: client.id },
      data:  { status: 'CANCELLED', cancelledAt: new Date() },
    });

    return apiOk({ message: 'Subscription cancelled' });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Cancellation failed', 500);
  }
}
