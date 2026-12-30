import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const VERIFY_TOKEN = process.env.META_WEBHOOK_VERIFY_TOKEN ?? 'growthmark_meta_webhook';

// Meta webhook verification handshake
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode      = searchParams.get('hub.mode');
  const token     = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }
  return new NextResponse('Forbidden', { status: 403 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body.object === 'page' || body.object === 'instagram') {
      for (const entry of body.entry ?? []) {
        for (const change of entry.changes ?? []) {
          if (change.field === 'leadgen') {
            await handleLeadgenEvent(change.value);
          }
        }
        for (const messaging of entry.messaging ?? []) {
          // Instagram DM or Messenger — log as a lead
          if (messaging.message) {
            await handleMessengerLead(messaging);
          }
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (e) {
    console.error('Meta webhook error:', e);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

async function fetchMetaLeadData(leadgenId: string): Promise<{ name: string; phone?: string; email?: string }> {
  const accessToken = process.env.META_ACCESS_TOKEN;
  if (!accessToken) return { name: 'Meta Lead' };

  try {
    const url = `https://graph.facebook.com/v18.0/${leadgenId}?fields=field_data&access_token=${accessToken}`;
    const res = await fetch(url, { next: { revalidate: 0 } });
    if (!res.ok) return { name: 'Meta Lead' };

    const data = await res.json();
    const fields: Record<string, string> = {};
    for (const f of (data.field_data ?? [])) {
      fields[(f.name as string).toLowerCase()] = (f.values as string[])?.[0] ?? '';
    }

    const name =
      fields.full_name ||
      [fields.first_name, fields.last_name].filter(Boolean).join(' ') ||
      'Meta Lead';

    return {
      name:  name,
      phone: fields.phone_number || fields.phone || undefined,
      email: fields.email || undefined,
    };
  } catch {
    return { name: 'Meta Lead' };
  }
}

async function handleLeadgenEvent(value: any) {
  const { page_id, leadgen_id, form_id } = value;
  if (!page_id) return;

  // Find the client via their Meta page ID stored in targeting JSON
  const campaigns = await db.campaign.findMany({
    where: { targeting: { path: ['pageId'], equals: page_id } },
    include: { client: true },
  });

  // Fetch actual lead data from Meta Graph API (once, shared across campaigns)
  const leadData = leadgen_id
    ? await fetchMetaLeadData(leadgen_id)
    : { name: 'Meta Lead' };

  for (const campaign of campaigns) {
    await db.lead.create({
      data: {
        clientId:    campaign.clientId,
        name:        leadData.name,
        phone:       leadData.phone ?? null,
        email:       leadData.email ?? null,
        source:      'META_ADS',
        status:      'NEW',
        notes:       `Meta Lead Ads form. Form ID: ${form_id ?? '—'}. Lead ID: ${leadgen_id ?? '—'}.`,
        utmSource:   'facebook',
        utmMedium:   'cpc',
        utmCampaign: campaign.name,
      },
    });
    await db.campaign.update({
      where: { id: campaign.id },
      data: { leads: { increment: 1 } },
    });
  }
}

async function handleMessengerLead(messaging: any) {
  const senderId = messaging.sender?.id;
  if (!senderId) return;

  // Best-effort: log a generic lead if we have no better mapping
  console.log('Messenger message from:', senderId, messaging.message?.text);
}
