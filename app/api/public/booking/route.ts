// Public endpoint — called from client subdomains/websites (no auth required)
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';
import { sendNewBookingEmail } from '@/lib/email';
import { rateLimit, getClientIp } from '@/lib/ratelimit';

const schema = z.object({
  businessSlug: z.string(),
  name:         z.string().min(1).max(100),
  phone:        z.string().min(6).max(20),
  email:        z.string().email().optional().or(z.literal('')),
  service:      z.string().max(200).optional(),
  date:         z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  timeSlot:     z.string().min(1).max(100),
  notes:        z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = await rateLimit(`booking:${ip}`, 3, 60);
    if (!rl.success) return apiError('Too many requests. Please wait a moment.', 429);

    const body = schema.parse(await req.json());

    const client = await db.client.findUnique({
      where:  { businessSlug: body.businessSlug },
      select: {
        id: true, businessName: true, isActive: true,
        phone: true, whatsappNumber: true,
        user: { select: { email: true } },
      },
    });
    if (!client)         return apiError('Business not found', 404);
    if (!client.isActive) return apiError('Business not active', 403);

    const appointmentDate = new Date(body.date + 'T00:00:00');

    const booking = await db.booking.create({
      data: {
        clientId: client.id,
        name:     body.name,
        phone:    body.phone,
        email:    body.email || null,
        service:  body.service || null,
        date:     appointmentDate,
        timeSlot: body.timeSlot,
        notes:    body.notes || null,
      },
    });

    // Notify business owner by email (non-blocking)
    sendNewBookingEmail(
      client.user.email,
      client.businessName,
      body.name,
      body.phone,
      body.service ?? null,
      new Date(body.date + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
      body.timeSlot,
    ).catch(console.error);

    return apiOk({ success: true, bookingId: booking.id }, 201);
  } catch (err: any) {
    if (err.name === 'ZodError') return apiError(err.errors[0]?.message ?? 'Invalid data', 400);
    console.error('[public/booking]', err);
    return apiError('Failed to submit booking', 500);
  }
}
