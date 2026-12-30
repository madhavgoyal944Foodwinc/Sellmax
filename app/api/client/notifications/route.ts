import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

export async function GET() {
  try {
    const { client } = await getClientFromSession();

    const since48h = new Date(Date.now() - 48 * 60 * 60 * 1000);

    const [recentLeads, pendingCreatives, completedBookings] = await Promise.all([
      db.lead.findMany({
        where:   { clientId: client.id, createdAt: { gte: since48h } },
        orderBy: { createdAt: 'desc' },
        take:    5,
        select:  { id: true, name: true, source: true, createdAt: true },
      }),
      db.creative.count({
        where: { clientId: client.id, status: 'PENDING_APPROVAL' },
      }),
      db.booking.findMany({
        where:   { clientId: client.id, status: 'COMPLETED', updatedAt: { gte: since48h } },
        orderBy: { updatedAt: 'desc' },
        take:    3,
        select:  { id: true, name: true, updatedAt: true },
      }),
    ]);

    const items: Array<{
      id: string; type: string; message: string; href: string; createdAt: Date;
    }> = [];

    // One item per recent lead
    for (const lead of recentLeads) {
      const src = lead.source.replace(/_/g, ' ').toLowerCase();
      items.push({
        id:        `lead-${lead.id}`,
        type:      'NEW_LEAD',
        message:   `New enquiry from ${lead.name} via ${src}`,
        href:      '/dashboard/leads',
        createdAt: lead.createdAt,
      });
    }

    // One aggregated item for pending creatives
    if (pendingCreatives > 0) {
      items.push({
        id:        'creatives-pending',
        type:      'CREATIVE_PENDING',
        message:   `${pendingCreatives} creative${pendingCreatives > 1 ? 's' : ''} waiting for your approval`,
        href:      '/dashboard/creatives',
        createdAt: new Date(),
      });
    }

    // Review nudge for recently completed bookings
    for (const booking of completedBookings) {
      items.push({
        id:        `review-${booking.id}`,
        type:      'REVIEW_NUDGE',
        message:   `Ask ${booking.name} for a Google review — check your email for a ready-made message`,
        href:      '/dashboard/bookings',
        createdAt: booking.updatedAt,
      });
    }

    // Sort by time, newest first
    items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return apiOk({ count: items.length, items });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed to fetch notifications', 500);
  }
}
