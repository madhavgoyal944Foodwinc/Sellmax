import { NextRequest, NextResponse } from 'next/server';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError } from '@/lib/utils';

function escapeCsv(val: string | null | undefined): string {
  if (val == null) return '';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') as any;
    const source = searchParams.get('source') as any;

    const where: any = { clientId: client.id };
    if (status) where.status = status;
    if (source) where.source = source;

    const leads = await db.lead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 5000,
    });

    const headers = ['Name', 'Phone', 'Email', 'Message', 'Source', 'Status', 'Follow-up Date', 'Date'];
    const rows = leads.map(l => [
      escapeCsv(l.name),
      escapeCsv(l.phone),
      escapeCsv(l.email),
      escapeCsv(l.message),
      escapeCsv(l.source),
      escapeCsv(l.status),
      escapeCsv(l.followUpAt ? new Date(l.followUpAt).toLocaleDateString('en-IN') : null),
      escapeCsv(new Date(l.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })),
    ].join(','));

    const csv = [headers.join(','), ...rows].join('\n');
    const filename = `${client.businessName.replace(/[^a-z0-9]/gi, '-')}-leads-${new Date().toISOString().slice(0,10)}.csv`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Export failed', 500);
  }
}
