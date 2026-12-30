import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '@/lib/db';
import { apiOk, apiError } from '@/lib/utils';

const schema = z.object({
  token:    z.string().min(1),
  password: z.string().min(8).max(100),
});

export async function POST(req: NextRequest) {
  try {
    const { token, password } = schema.parse(await req.json());

    const record = await db.passwordResetToken.findUnique({ where: { token } });

    if (!record)              return apiError('Invalid or expired reset link.', 400);
    if (record.used)          return apiError('This reset link has already been used.', 400);
    if (record.expiresAt < new Date()) return apiError('This reset link has expired. Please request a new one.', 400);

    const hashed = await bcrypt.hash(password, 12);

    await db.$transaction([
      db.user.update({
        where: { email: record.email },
        data:  { password: hashed },
      }),
      db.passwordResetToken.update({
        where: { id: record.id },
        data:  { used: true },
      }),
    ]);

    return apiOk({ message: 'Password updated successfully. You can now log in.' });
  } catch (err: any) {
    if (err.name === 'ZodError') return apiError(err.errors[0]?.message ?? 'Invalid input', 400);
    console.error('[reset-password]', err);
    return apiError('Something went wrong', 500);
  }
}
