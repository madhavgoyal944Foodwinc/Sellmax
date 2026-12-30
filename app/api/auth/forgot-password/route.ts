import { NextRequest } from 'next/server';
import crypto from 'crypto';
import { z } from 'zod';
import { db } from '@/lib/db';
import { apiOk, apiError } from '@/lib/utils';
import { sendPasswordResetEmail } from '@/lib/email';
import { rateLimit, getClientIp } from '@/lib/ratelimit';

const schema = z.object({ email: z.string().email() });

export async function POST(req: NextRequest) {
  try {
    // 3 reset requests per IP per 15 minutes (prevents email spam)
    const ip = getClientIp(req);
    const rl = await rateLimit(`forgot-pw:${ip}`, 3, 900);
    if (!rl.success) return apiOk({ message: 'If that email exists, a reset link has been sent.' });

    const { email } = schema.parse(await req.json());
    const normalised = email.toLowerCase();

    // Always return success to prevent email enumeration
    const user = await db.user.findUnique({ where: { email: normalised } });
    if (!user) return apiOk({ message: 'If that email exists, a reset link has been sent.' });

    // Invalidate any existing unexpired tokens for this email
    await db.passwordResetToken.updateMany({
      where: { email: normalised, used: false },
      data:  { used: true },
    });

    const rawToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await db.passwordResetToken.create({
      data: { email: normalised, token: rawToken, expiresAt },
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${rawToken}`;
    await sendPasswordResetEmail(normalised, user.name, resetUrl).catch(console.error);

    return apiOk({ message: 'If that email exists, a reset link has been sent.' });
  } catch (err: any) {
    if (err.name === 'ZodError') return apiError('Invalid email', 400);
    console.error('[forgot-password]', err);
    return apiError('Something went wrong', 500);
  }
}
