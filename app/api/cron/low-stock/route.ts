import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';
import { Resend } from 'resend';

const getResend = () => new Resend(process.env.RESEND_API_KEY ?? 'placeholder');
const FROM   = process.env.EMAIL_FROM ?? 'SellMax <noreply@sellmax.in>';

// Runs daily. Finds products with stockQty at or below lowStockThreshold
// and sends one email per client listing all items that need restocking.
export async function POST(req: NextRequest) {
  const secret =
    req.headers.get('x-cron-secret') ??
    req.nextUrl.searchParams.get('secret');
  if (!secret || secret !== process.env.CRON_SECRET) {
    return apiError('Unauthorized', 401);
  }

  // Find all tracked products at or below threshold
  const lowProducts = await db.product.findMany({
    where: {
      isActive: true,
      stockQty: { not: null, lte: db.product.fields.lowStockThreshold },
    },
    include: {
      client: { include: { user: { select: { email: true } } } },
    },
    orderBy: { stockQty: 'asc' },
  });

  // Group by client
  const byClient: Record<string, typeof lowProducts> = {};
  for (const p of lowProducts) {
    if (!byClient[p.clientId]) byClient[p.clientId] = [];
    byClient[p.clientId].push(p);
  }

  let sent   = 0;
  let errors = 0;

  for (const clientId of Object.keys(byClient)) {
    const products = byClient[clientId];
    const client   = products[0].client;
    try {
      const rows = products.map(p => `
        <tr>
          <td style="padding:10px 12px;font-weight:600;color:#0f172a;">${p.name}</td>
          <td style="padding:10px 12px;text-align:center;${p.stockQty === 0 ? 'color:#ef4444;font-weight:700;' : 'color:#D97706;font-weight:600;'}">
            ${p.stockQty === 0 ? '❌ Out of stock' : `${p.stockQty} remaining`}
          </td>
          <td style="padding:10px 12px;color:#94a3b8;text-align:center;">Alert at: ${p.lowStockThreshold}</td>
        </tr>`).join('');

      const outCount = products.filter(p => p.stockQty === 0).length;
      const lowCount = products.filter(p => (p.stockQty ?? 0) > 0).length;

      await getResend().emails.send({
        from: FROM, to: client.user.email,
        subject: `📦 ${products.length} item${products.length !== 1 ? 's' : ''} need restocking — ${client.businessName}`,
        html: `
          <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
            <div style="background:linear-gradient(135deg,#F59E0B,#D97706);border-radius:16px;padding:24px;text-align:center;margin-bottom:24px;">
              <div style="font-size:36px;margin-bottom:8px;">📦</div>
              <h2 style="color:#fff;margin:0 0 4px;">Restock Alert</h2>
              <p style="color:rgba(255,255,255,0.9);margin:0;font-size:14px;">${client.businessName}</p>
            </div>
            ${outCount > 0 ? `<p style="color:#ef4444;font-weight:600;">${outCount} item${outCount !== 1 ? 's are' : ' is'} out of stock.</p>` : ''}
            ${lowCount > 0 ? `<p style="color:#D97706;">${lowCount} item${lowCount !== 1 ? 's are' : ' is'} running low.</p>` : ''}
            <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;margin:16px 0;">
              <thead>
                <tr style="background:#f8fafc;">
                  <th style="padding:10px 12px;text-align:left;font-size:11px;color:#94a3b8;font-weight:700;text-transform:uppercase;">Product</th>
                  <th style="padding:10px 12px;text-align:center;font-size:11px;color:#94a3b8;font-weight:700;text-transform:uppercase;">Stock</th>
                  <th style="padding:10px 12px;text-align:center;font-size:11px;color:#94a3b8;font-weight:700;text-transform:uppercase;">Threshold</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/inventory"
               style="display:inline-block;background:#F59E0B;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;">
              Update Inventory →
            </a>
          </div>
        `,
      });
      sent++;
    } catch (e) {
      console.error(`[low-stock] Client ${clientId}:`, e);
      errors++;
    }
  }

  return apiOk({ sent, errors, lowProducts: lowProducts.length, clientsNotified: Object.keys(byClient).length });
}
