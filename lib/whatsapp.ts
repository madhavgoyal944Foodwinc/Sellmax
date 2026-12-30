/**
 * WhatsApp Business Cloud API (Meta)
 * Sends a text notification to the business owner's phone when a new lead arrives.
 *
 * Required env vars:
 *   META_ACCESS_TOKEN      — already present (used for Meta Ads)
 *   WHATSAPP_PHONE_NUMBER_ID — the WhatsApp Business phone number ID from Meta Developer Console
 *
 * If WHATSAPP_PHONE_NUMBER_ID is not set, all calls are silently skipped so
 * the lead flow never breaks just because WA isn't configured yet.
 */

const GRAPH_URL = 'https://graph.facebook.com/v19.0';

function cleanPhone(phone: string): string {
  // Strip non-digits and ensure Indian numbers have country code
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) return digits;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export async function sendLeadNotificationWhatsApp(opts: {
  toPhone:      string;        // business owner's phone / whatsappNumber
  businessName: string;
  leadName:     string;
  leadPhone:    string | null;
  leadMessage:  string | null;
  source:       string;
}): Promise<void> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken   = process.env.META_ACCESS_TOKEN;

  if (!phoneNumberId || !accessToken) return; // not configured — skip silently

  const to = cleanPhone(opts.toPhone);
  if (!to || to.length < 10) return;

  const sourceLabel = opts.source.replace(/_/g, ' ').toLowerCase();

  const body = [
    `🔔 *New Lead — ${opts.businessName}*`,
    ``,
    `👤 *Name:* ${opts.leadName}`,
    opts.leadPhone  ? `📱 *Phone:* ${opts.leadPhone}` : null,
    opts.leadMessage ? `💬 *Message:* ${opts.leadMessage}` : null,
    `📍 *Source:* ${sourceLabel}`,
    ``,
    `View leads → ${process.env.NEXT_PUBLIC_APP_URL ?? 'https://platform.growthmark.in'}/dashboard/leads`,
  ].filter(Boolean).join('\n');

  await fetch(`${GRAPH_URL}/${phoneNumberId}/messages`, {
    method:  'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { body, preview_url: false },
    }),
  }).catch(err => console.error('[whatsapp] send failed:', err));
}
