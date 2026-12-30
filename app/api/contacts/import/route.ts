import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getClientFromSession } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';

// Syncs contacts from leads, bookings, and orders into the Contact table
export async function POST(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const { searchParams } = new URL(req.url);
    const source = searchParams.get('source') ?? 'ALL'; // ALL | LEADS | BOOKINGS | ORDERS

    let imported = 0;

    if (source === 'ALL' || source === 'LEADS') {
      const leads = await db.lead.findMany({
        where: { clientId: client.id, phone: { not: null } },
        select: { name: true, phone: true, email: true },
      });
      for (const l of leads) {
        if (!l.phone) continue;
        await db.contact.upsert({
          where:  { clientId_phone: { clientId: client.id, phone: l.phone } },
          update: { name: l.name, email: l.email ?? undefined },
          create: { clientId: client.id, name: l.name, phone: l.phone, email: l.email ?? null, source: 'LEAD', tags: [] },
        }).catch(() => {});
        imported++;
      }
    }

    if (source === 'ALL' || source === 'BOOKINGS') {
      const bookings = await db.booking.findMany({
        where: { clientId: client.id, phone: { not: '' } },
        select: { name: true, phone: true, email: true },
        distinct: ['phone'],
      });
      for (const b of bookings) {
        if (!b.phone) continue;
        await db.contact.upsert({
          where:  { clientId_phone: { clientId: client.id, phone: b.phone } },
          update: { name: b.name },
          create: { clientId: client.id, name: b.name, phone: b.phone, email: b.email ?? null, source: 'BOOKING', tags: [] },
        }).catch(() => {});
        imported++;
      }
    }

    if (source === 'ALL' || source === 'ORDERS') {
      const orders = await db.order.findMany({
        where: { clientId: client.id },
        select: { customerName: true, customerPhone: true, customerEmail: true },
        distinct: ['customerPhone'],
      });
      for (const o of orders) {
        await db.contact.upsert({
          where:  { clientId_phone: { clientId: client.id, phone: o.customerPhone } },
          update: { name: o.customerName },
          create: { clientId: client.id, name: o.customerName, phone: o.customerPhone, email: o.customerEmail ?? null, source: 'ORDER', tags: [] },
        }).catch(() => {});
        imported++;
      }
    }

    const total = await db.contact.count({ where: { clientId: client.id } });
    return apiOk({ imported, total });
  } catch (e: any) {
    return apiError(e.message ?? 'Failed', 500);
  }
}
