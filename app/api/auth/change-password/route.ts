import { NextRequest } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

const Schema = z.object({
  currentPassword: z.string().min(1),
  newPassword:     z.string().min(8, 'New password must be at least 8 characters'),
});

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body    = await req.json();
    const { currentPassword, newPassword } = Schema.parse(body);

    const user = await db.user.findUnique({ where: { id: session.user.id } });
    if (!user?.password) return apiError('Account uses social login — cannot set password', 400);

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return apiError('Current password is incorrect', 400);

    if (currentPassword === newPassword) return apiError('New password must differ from current', 400);

    const hashed = await bcrypt.hash(newPassword, 12);
    await db.user.update({ where: { id: user.id }, data: { password: hashed } });

    return apiOk({ message: 'Password changed successfully' });
  } catch (err: any) {
    if (err.name === 'ZodError')       return apiError(err.errors[0]?.message ?? 'Invalid input', 400);
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed to change password', 500);
  }
}
