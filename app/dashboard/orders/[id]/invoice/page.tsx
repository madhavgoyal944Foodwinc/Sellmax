import { db } from '@/lib/db';
import { getClientFromSession } from '@/lib/auth';
import { notFound, redirect } from 'next/navigation';
import InvoicePrint from './InvoicePrint';

type Props = { params: { id: string } };

export default async function InvoicePage({ params }: Props) {
  let client;
  try { ({ client } = await getClientFromSession()); }
  catch { redirect('/login'); }

  const order = await db.order.findFirst({
    where: { id: params.id, clientId: client.id },
  });
  if (!order) notFound();

  const full = await db.client.findUnique({
    where: { id: client.id },
    select: {
      businessName: true, phone: true, email: true, address: true,
      city: true, state: true, logoUrl: true, gstNumber: true,
      website: { select: { subdomain: true, settings: true } },
    },
  });

  const wsSettings = (full?.website?.settings as Record<string, any>) ?? {};
  const gstPercent = (wsSettings.invoiceGstPercent as number) ?? 0;

  return (
    <InvoicePrint
      order={{
        orderNumber:    order.orderNumber,
        customerName:   order.customerName,
        customerPhone:  order.customerPhone,
        customerEmail:  order.customerEmail,
        items:          order.items as any[],
        subtotal:       order.subtotal,
        deliveryCharge: order.deliveryCharge,
        discountAmount: order.discountAmount,
        couponCode:     order.couponCode,
        total:          order.total,
        address:        order.address as any,
        notes:          order.notes,
        status:         order.status,
        paymentStatus:  order.paymentStatus,
        createdAt:      order.createdAt.toISOString(),
      }}
      business={{
        businessName: full?.businessName ?? '',
        phone:        full?.phone        ?? '',
        email:        full?.email        ?? null,
        address:      full?.address      ?? null,
        city:         full?.city         ?? '',
        state:        full?.state        ?? '',
        logoUrl:      full?.logoUrl      ?? null,
        gstNumber:    full?.gstNumber    ?? null,
        subdomain:    full?.website?.subdomain ?? null,
      }}
      gstPercent={gstPercent}
    />
  );
}
