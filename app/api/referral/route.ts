import { NextRequest } from 'next/server';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();

    const referrals = await db.client.findMany({
      where:  { referredByCode: client.referralCode ?? '' },
      select: {
        id:           true,
        businessName: true,
        city:         true,
        createdAt:    true,
        subscription: { select: { status: true, plan: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const activated = referrals.filter(r => r.subscription?.status === 'ACTIVE').length;

    return apiOk({
      referralCode:  client.referralCode,
      walletCredits: client.walletCredits,
      referrals:     referrals.map(r => ({
        id:           r.id,
        businessName: r.businessName,
        city:         r.city,
        joinedAt:     r.createdAt,
        plan:         r.subscription?.plan ?? 'TRIAL',
        status:       r.subscription?.status ?? 'TRIAL',
        credited:     r.subscription?.status === 'ACTIVE',
      })),
      stats: {
        total:     referrals.length,
        activated,
        pending:   referrals.length - activated,
        earned:    activated * 50000, // paise
      },
    });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    console.error('[referral GET]', err);
    return apiError('Failed to load referral data', 500);
  }
}
