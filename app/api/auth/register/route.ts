import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '@/lib/db';
import { apiError, apiOk, slugify } from '@/lib/utils';
import { PLAN_CONFIG } from '@/lib/cashfree';
import { sendWelcomeEmail } from '@/lib/email';
import { rateLimit, getClientIp } from '@/lib/ratelimit';

const schema = z.object({
  name:           z.string().min(2).max(100),
  email:          z.string().email(),
  phone:          z.string().min(10).max(15),
  password:       z.string().min(8).max(100),
  plan:           z.enum(['STARTER', 'GROWTH', 'PROFESSIONAL']).default('GROWTH'),
  referredByCode: z.string().length(6).toUpperCase().optional(),
});

function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous chars
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export async function POST(req: NextRequest) {
  try {
    // 10 registration attempts per IP per 15 minutes
    const ip = getClientIp(req);
    const rl = await rateLimit(`register:${ip}`, 10, 900);
    if (!rl.success) return apiError('Too many registration attempts. Please try again later.', 429);

    const body = await req.json();
    const data = schema.parse(body);

    const existing = await db.user.findUnique({ where: { email: data.email.toLowerCase() } });
    if (existing) return apiError('An account with this email already exists', 409);

    // Validate referral code if provided
    if (data.referredByCode) {
      const referrer = await db.client.findUnique({ where: { referralCode: data.referredByCode } });
      if (!referrer) return apiError('Invalid referral code', 400);
    }

    const hashedPw = await bcrypt.hash(data.password, 12);
    const planCfg  = PLAN_CONFIG[data.plan];

    // Create user + subscription in a transaction
    const user = await db.$transaction(async (tx) => {
      const u = await tx.user.create({
        data: {
          email:    data.email.toLowerCase(),
          name:     data.name,
          phone:    data.phone,
          password: hashedPw,
          role:     'CLIENT',
        },
      });

      // Create a placeholder client record (fully filled in onboarding)
      const baseSlug = slugify(data.name);
      let slug = baseSlug;
      let n = 1;
      while (await tx.client.findUnique({ where: { businessSlug: slug } })) {
        slug = `${baseSlug}-${n++}`;
      }

      // Generate unique referral code
      let referralCode = generateReferralCode();
      while (await tx.client.findUnique({ where: { referralCode } })) {
        referralCode = generateReferralCode();
      }

      const client = await tx.client.create({
        data: {
          userId:         u.id,
          businessName:   data.name + "'s Business",
          businessSlug:   slug,
          category:       'OTHER',
          phone:          data.phone,
          city:           '',
          state:          '',
          onboardingDone: false,
          onboardingStep: 0,
          referralCode,
          referredByCode: data.referredByCode ?? null,
        },
      });

      // Create trial subscription
      const trialEnd = new Date();
      trialEnd.setDate(trialEnd.getDate() + 7);
      await tx.subscription.create({
        data: {
          clientId:          client.id,
          plan:              data.plan,
          status:            'TRIAL',
          trialEndsAt:       trialEnd,
          creativesPerMonth: planCfg.creativesPerMonth,
          videosPerMonth:    planCfg.videosPerMonth,
          hasMetaAds:        planCfg.hasMetaAds,
          hasLeadDashboard:  planCfg.hasLeadDashboard,
          hasCampaignOptimisation: planCfg.hasCampaignOptimisation,
          hasPrioritySupport: planCfg.hasPrioritySupport,
        },
      });

      return u;
    });

    // Send welcome email (non-blocking)
    sendWelcomeEmail(user.email, user.name).catch(console.error);

    return apiOk({ message: 'Account created successfully', userId: user.id }, 201);
  } catch (err: any) {
    if (err.name === 'ZodError') return apiError(err.errors[0]?.message ?? 'Invalid input', 400);
    console.error('[register]', err);
    return apiError('Registration failed. Please try again.', 500);
  }
}
