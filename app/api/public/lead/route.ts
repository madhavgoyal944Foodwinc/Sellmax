// Public endpoint — called from client subdomains/websites
// No auth required; uses businessSlug to identify the client
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';
import { sendNewLeadEmail } from '@/lib/email';
import { sendLeadNotificationWhatsApp } from '@/lib/whatsapp';
import { rateLimit, getClientIp } from '@/lib/ratelimit';

const schema = z.object({
  businessSlug: z.string(),
  name:         z.string().min(1).max(100),
  phone:        z.string().optional(),
  email:        z.string().email().optional(),
  message:      z.string().optional(),
  source:       z.enum(['WEBSITE','META_ADS','WHATSAPP']).default('WEBSITE'),
  pageUrl:      z.string().optional(),
  utmSource:    z.string().optional(),
  utmMedium:    z.string().optional(),
  utmCampaign:  z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    // 5 lead submissions per IP per minute
    const ip  = getClientIp(req);
    const rl  = await rateLimit(`lead:${ip}`, 5, 60);
    if (!rl.success) return apiError('Too many requests. Please wait a moment.', 429);

    const body = await req.json();
    const data = schema.parse(body);

    const client = await db.client.findUnique({
      where:  { businessSlug: data.businessSlug },
      select: {
        id: true, businessName: true, isActive: true,
        phone: true, whatsappNumber: true,
        user: { select: { email: true } },
      },
    });
    if (!client) return apiError('Business not found', 404);
    if (!client.isActive) return apiError('Business not active', 403);

    const { businessSlug: _, ...leadData } = data;
    const lead = await db.lead.create({
      data: {
        clientId: client.id,
        ...leadData,
        ipAddress: req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? undefined,
      },
    });

    // ── Notify business owner — email ────────────────────────────────
    sendNewLeadEmail(
      client.user.email, client.businessName, data.name, data.source,
    ).catch(console.error);

    // ── Notify business owner — WhatsApp ─────────────────────────────
    // Uses whatsappNumber if set, falls back to business phone.
    // Silently skipped if WHATSAPP_PHONE_NUMBER_ID is not configured.
    const notifyPhone = client.whatsappNumber || client.phone;
    if (notifyPhone) {
      sendLeadNotificationWhatsApp({
        toPhone:      notifyPhone,
        businessName: client.businessName,
        leadName:     data.name,
        leadPhone:    data.phone ?? null,
        leadMessage:  data.message ?? null,
        source:       data.source,
      }).catch(console.error);
    }

    // ── Track analytics event ─────────────────────────────────────────
    db.analyticsEvent.create({
      data: { clientId: client.id, event: 'lead_created', metadata: { source: data.source } },
    }).catch(() => {});

    return apiOk({ success: true, leadId: lead.id }, 201);
  } catch (err: any) {
    if (err.name === 'ZodError') return apiError(err.errors[0]?.message, 400);
    console.error('[public/lead]', err);
    return apiError('Failed to submit enquiry', 500);
  }
}
