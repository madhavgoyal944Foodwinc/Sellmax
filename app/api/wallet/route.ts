import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';
import { Resend } from 'resend';

const getResend = () => new Resend(process.env.RESEND_API_KEY ?? 'placeholder');
const FROM   = process.env.EMAIL_FROM ?? 'SellMax <noreply@sellmax.in>';

export async function GET() {
  try {
    const { client } = await getClientFromSession();
    return apiOk({ walletCredits: client.walletCredits });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed', 500);
  }
}

const redeemSchema = z.object({
  amount: z.number().int().min(10000).max(500000), // paise, min ₹100
});

export async function POST(req: NextRequest) {
  try {
    const { client, session } = await getClientFromSession();
    const { amount } = redeemSchema.parse(await req.json());

    if (client.walletCredits < amount) {
      return apiError('Insufficient wallet credits', 400);
    }

    // Deduct credits
    await db.client.update({
      where: { id: client.id },
      data:  { walletCredits: { decrement: amount } },
    });

    // Notify admin to apply the discount on next renewal
    const rupees = amount / 100;
    getResend().emails.send({
      from:    FROM,
      to:      process.env.ADMIN_EMAIL ?? 'admin@growthmark.in',
      subject: `Wallet redemption request — ${client.businessName}`,
      html: `
        <div style="font-family:Inter,sans-serif;max-width:480px;margin:0 auto;padding:32px;">
          <h2 style="color:#0EA5E9;">Wallet Redemption Request</h2>
          <p><strong>${client.businessName}</strong> (${session.user.email}) has requested to redeem
          <strong>₹${rupees.toLocaleString('en-IN')}</strong> in wallet credits.</p>
          <p>Please apply this as a discount on their next renewal in the Cashfree dashboard.</p>
          <p style="font-size:13px;color:#94a3b8;">Client ID: ${client.id}</p>
        </div>
      `,
    }).catch(console.error);

    return apiOk({
      redeemed:      amount,
      walletCredits: client.walletCredits - amount,
      message:       `₹${rupees.toLocaleString('en-IN')} will be applied as a discount on your next renewal.`,
    });
  } catch (err: any) {
    if (err.name === 'ZodError')      return apiError('Invalid amount', 400);
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    console.error('[wallet redeem]', err);
    return apiError('Redemption failed', 500);
  }
}
