import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();

    const clients = await db.client.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user:         { select: { email: true } },
        subscription: { select: { plan: true, status: true, currentPeriodEnd: true } },
        _count:       { select: { leads: true, creatives: true, campaigns: true } },
      },
    });

    const headers = [
      'Business Name', 'Email', 'Phone', 'City', 'State',
      'Category', 'Plan', 'Sub Status', 'Leads', 'Creatives',
      'Campaigns', 'Renews', 'Joined',
    ];

    const rows = clients.map(c => [
      c.businessName,
      c.user.email,
      c.phone ?? '',
      c.city,
      c.state,
      c.category,
      c.subscription?.plan   ?? '',
      c.subscription?.status ?? '',
      c._count.leads.toString(),
      c._count.creatives.toString(),
      c._count.campaigns.toString(),
      c.subscription?.currentPeriodEnd
        ? new Date(c.subscription.currentPeriodEnd).toLocaleDateString('en-IN')
        : '',
      new Date(c.createdAt).toLocaleDateString('en-IN'),
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    return new NextResponse('﻿' + csv, {
      headers: {
        'Content-Type':        'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="clients-${new Date().toISOString().slice(0,10)}.csv"`,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
}
