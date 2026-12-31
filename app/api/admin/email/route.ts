import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';
import { Resend } from 'resend';

const getResend = () => new Resend(process.env.RESEND_API_KEY ?? 'placeholder');
const FROM   = process.env.EMAIL_FROM ?? 'SellMax <noreply@sellmax.in>';

const Schema = z.object({
  subject:      z.string().min(3).max(200),
  body:         z.string().min(10),
  planFilter:   z.enum(['STARTER', 'GROWTH', 'PROFESSIONAL', '']).optional(),
  statusFilter: z.enum(['TRIAL', 'ACTIVE', 'PAST_DUE', 'CANCELLED', '']).optional(),
});

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const data = Schema.parse(await req.json());

    const where: any = { isActive: true };
    if (data.planFilter || data.statusFilter) {
      where.subscription = {};
      if (data.planFilter)   where.subscription.plan   = data.planFilter;
      if (data.statusFilter) where.subscription.status = data.statusFilter;
    }

    const clients = await db.client.findMany({
      where,
      include: { user: { select: { email: true, name: true } } },
    });

    if (clients.length === 0) return apiError('No clients match the selected filters', 400);

    const htmlBody = `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;padding:32px;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px;padding-bottom:16px;border-bottom:1px solid #e2e8f0;">
          <div style="width:36px;height:36px;background:#0EA5E9;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:16px;">G</div>
          <div style="font-weight:700;font-size:16px;color:#0f172a;">GrowthMark</div>
        </div>
        <div style="color:#334155;font-size:15px;line-height:1.7;">
          ${data.body.replace(/\n/g, '<br />')}
        </div>
        <div style="margin-top:28px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8;">
          GrowthMark · Digital Marketing for Indian Businesses
        </div>
      </div>`;

    let sent = 0, errors = 0;
    // Resend supports batch send up to 100 at once
    const batch = clients.map(c => ({
      from:    FROM,
      to:      c.user.email,
      subject: data.subject,
      html:    htmlBody.replace('Hi,', `Hi ${c.user.name ?? c.businessName},`),
    }));

    // Send in chunks of 50
    for (let i = 0; i < batch.length; i += 50) {
      const chunk = batch.slice(i, i + 50);
      try {
        await getResend().batch.send(chunk);
        sent += chunk.length;
      } catch {
        errors += chunk.length;
      }
    }

    return apiOk({ sent, errors, total: clients.length });
  } catch (err: any) {
    if (err.name === 'ZodError')     return apiError(err.errors[0]?.message ?? 'Invalid input', 400);
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Failed to send emails', 500);
  }
}
