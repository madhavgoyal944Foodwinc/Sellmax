import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { z } from 'zod';
import { apiOk, apiError } from '@/lib/utils';
import { createCashfreeOrder, CF_PG_CHECKOUT_URL } from '@/lib/cashfree';

const checkoutSchema = z.object({
  customerName:  z.string().min(2).max(100),
  customerPhone: z.string().min(10).max(15),
  customerEmail: z.string().email().optional().or(z.literal('')),
  address: z.object({
    line1:   z.string().min(5).max(200),
    city:    z.string().min(2).max(100),
    state:   z.string().min(2).max(100),
    pincode: z.string().length(6),
  }),
  items: z.array(z.object({
    productId: z.string(),
    name:      z.string(),
    price:     z.number().int().positive(), // paise
    qty:       z.number().int().positive(),
    imageUrl:  z.string().nullable().optional(),
  })).min(1),
  deliveryCharge: z.number().int().min(0).default(0),
  couponCode:     z.string().toUpperCase().optional(),
  notes:          z.string().max(500).optional(),
});

function generateOrderNumber() {
  const now = new Date();
  const yy  = String(now.getFullYear()).slice(2);
  const mm  = String(now.getMonth() + 1).padStart(2, '0');
  const seq = String(Math.floor(Math.random() * 90000) + 10000);
  return `ORD-${yy}${mm}-${seq}`;
}

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const website = await db.clientWebsite.findUnique({
      where:   { subdomain: params.slug },
      include: { client: { include: { user: { select: { email: true } } } } },
    });
    if (!website || website.status === 'DRAFT') return apiError('Not found', 404);

    const body = checkoutSchema.parse(await req.json());
    const { client } = website;

    const subtotal = body.items.reduce((s, i) => s + i.price * i.qty, 0);

    // Validate and apply coupon
    let discountAmount = 0;
    let couponCode: string | null = null;
    if (body.couponCode) {
      const coupon = await db.coupon.findUnique({
        where: { clientId_code: { clientId: website.clientId, code: body.couponCode } },
      });
      if (coupon && coupon.isActive &&
          (!coupon.validUntil || coupon.validUntil > new Date()) &&
          (coupon.maxUses === null || coupon.usedCount < coupon.maxUses) &&
          subtotal >= coupon.minOrderValue) {
        discountAmount = coupon.discountType === 'PERCENT'
          ? Math.round(subtotal * coupon.discountValue / 100)
          : Math.min(coupon.discountValue, subtotal);
        couponCode = coupon.code;
        // Increment usage count
        db.coupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } }).catch(console.error);
      }
    }

    const total = subtotal - discountAmount + body.deliveryCharge;

    // Generate unique order number (retry once on collision)
    let orderNumber = generateOrderNumber();
    const exists = await db.order.findUnique({ where: { orderNumber } });
    if (exists) orderNumber = generateOrderNumber();

    // Cashfree order ID must be unique and ≤ 50 chars
    const cfOrderId = `CF${orderNumber.replace(/-/g, '')}`;
    const appUrl    = process.env.NEXT_PUBLIC_APP_URL ?? 'https://app.growthmark.in';
    const baseUrl   = appUrl.replace('app.', '');

    const cfSession = await createCashfreeOrder({
      orderId:      cfOrderId,
      amountRupees: total / 100,
      customer: {
        id:    `cust_${body.customerPhone.replace(/\D/g, '').slice(-10)}`,
        name:  body.customerName,
        phone: body.customerPhone,
        email: body.customerEmail || `${body.customerPhone.replace(/\D/g, '').slice(-10)}@noemail.in`,
      },
      returnUrl: `${baseUrl}/sites/${params.slug}/order-confirmed?orderId=${orderNumber}`,
      notifyUrl: `${appUrl}/api/webhooks/cashfree-orders`,
      note:      `Order from ${client.businessName}`,
    });

    // Save order to DB
    await db.order.create({
      data: {
        clientId:        client.id,
        orderNumber,
        customerName:    body.customerName,
        customerPhone:   body.customerPhone,
        customerEmail:   body.customerEmail || null,
        items:           body.items,
        subtotal,
        discountAmount,
        couponCode,
        deliveryCharge:  body.deliveryCharge,
        total,
        address:         body.address,
        notes:           body.notes || null,
        status:          'PENDING',
        paymentStatus:   'PENDING',
        cashfreeOrderId: cfSession.cf_order_id,
      },
    });

    return apiOk({
      orderNumber,
      paymentSessionId: cfSession.payment_session_id,
      checkoutUrl: `${CF_PG_CHECKOUT_URL}/${cfSession.payment_session_id}`,
    });
  } catch (e: any) {
    if (e.name === 'ZodError') return apiError(e.errors?.[0]?.message ?? 'Invalid data', 400);
    console.error('[checkout]', e);
    return apiError(e.message ?? 'Failed to create order', 500);
  }
}
