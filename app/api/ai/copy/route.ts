import { NextRequest } from 'next/server';
import { z } from 'zod';
import Anthropic from '@anthropic-ai/sdk';
import { getClientFromSession } from '@/lib/auth';
import { apiError, apiOk } from '@/lib/utils';

const getAnthropic = () => new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY ?? 'placeholder' });

const AD_TYPES = [
  'instagram_caption', 'facebook_ad', 'whatsapp_message',
  'google_search_ad', 'festival_greeting', 'offer_promotion', 'sms_marketing',
] as const;

const Schema = z.object({
  adType:   z.enum(AD_TYPES),
  occasion: z.string().max(100).optional(),
  notes:    z.string().max(300).optional(),
  language: z.enum(['english', 'hindi', 'hinglish']).default('english'),
});

const FORMAT_GUIDE: Record<string, string> = {
  instagram_caption: `Return JSON: {"sections":[{"label":"Caption","value":"...","maxChars":2200},{"label":"Hashtags","value":"#tag1 #tag2 ...","maxChars":null}]}`,
  facebook_ad:       `Return JSON: {"sections":[{"label":"Headline","value":"...","maxChars":40},{"label":"Primary Text","value":"...","maxChars":125},{"label":"Link Description","value":"...","maxChars":30},{"label":"CTA Button","value":"Learn More","maxChars":20}]}`,
  whatsapp_message:  `Return JSON: {"sections":[{"label":"Message","value":"...","maxChars":300}]}`,
  google_search_ad:  `Return JSON: {"sections":[{"label":"Headline 1","value":"...","maxChars":30},{"label":"Headline 2","value":"...","maxChars":30},{"label":"Headline 3","value":"...","maxChars":30},{"label":"Description 1","value":"...","maxChars":90},{"label":"Description 2","value":"...","maxChars":90},{"label":"Display URL Path","value":"...","maxChars":15}]}`,
  festival_greeting: `Return JSON: {"sections":[{"label":"Post Caption","value":"...","maxChars":null}]}`,
  offer_promotion:   `Return JSON: {"sections":[{"label":"Headline","value":"...","maxChars":60},{"label":"Body","value":"...","maxChars":null},{"label":"CTA","value":"...","maxChars":40}]}`,
  sms_marketing:     `Return JSON: {"sections":[{"label":"SMS Text","value":"...","maxChars":160}]}`,
};

const TYPE_LABEL: Record<string, string> = {
  instagram_caption: 'Instagram post caption',
  facebook_ad:       'Facebook/Meta advertisement',
  whatsapp_message:  'WhatsApp broadcast message',
  google_search_ad:  'Google search ad',
  festival_greeting: 'Festival greeting post',
  offer_promotion:   'Promotional offer announcement',
  sms_marketing:     'SMS marketing message',
};

export async function POST(req: NextRequest) {
  try {
    const { client: bizClient } = await getClientFromSession();
    const body = await req.json();
    const { adType, occasion, notes, language } = Schema.parse(body);

    const products = await (await import('@/lib/db')).db.product.findMany({
      where: { clientId: bizClient.id, isActive: true },
      select: { name: true, price: true },
      take: 6,
      orderBy: { sortOrder: 'asc' },
    });

    const productList = products.length > 0
      ? products.map(p => p.price ? `${p.name} (₹${Number(p.price).toLocaleString('en-IN')})` : p.name).join(', ')
      : null;

    const langInstr = language === 'hindi'
      ? 'Write ONLY in Hindi (Devanagari script). Use warm, conversational Hindi suitable for Indian business communication.'
      : language === 'hinglish'
      ? 'Write in Hinglish — a natural, casual mix of Hindi words in Latin script and English, as commonly used by urban Indians on social media.'
      : 'Write in clear, friendly English appropriate for Indian audiences.';

    const prompt = `You are an expert marketing copywriter specialising in Indian small and medium businesses.

BUSINESS PROFILE:
- Name: ${bizClient.businessName}
- Location: ${bizClient.city}, ${bizClient.state}
- Category: ${bizClient.category.replace(/_/g, ' ')}
${bizClient.description ? `- Description: ${bizClient.description}` : ''}
${bizClient.tagline ? `- Tagline: ${bizClient.tagline}` : ''}
${bizClient.usp ? `- Unique Selling Point: ${bizClient.usp}` : ''}
${bizClient.targetAudience ? `- Target Audience: ${bizClient.targetAudience}` : ''}
${productList ? `- Key Products/Services: ${productList}` : ''}
${occasion ? `- Occasion/Theme: ${occasion}` : ''}
${notes ? `- Additional requirements: ${notes}` : ''}

TASK: Write a ${TYPE_LABEL[adType]} for this business.
LANGUAGE: ${langInstr}
TONE: Warm, trustworthy, action-oriented. Feel local and authentic.
CULTURAL CONTEXT: Indian market. Use ₹ for prices, reference Indian festivals if relevant.

${FORMAT_GUIDE[adType]}

IMPORTANT: Return ONLY valid JSON matching the format above. No extra text, no markdown, no explanation.`;

    const message = await getAnthropic().messages.create({
      model:      'claude-sonnet-4-6',
      max_tokens: 1024,
      messages:   [{ role: 'user', content: prompt }],
    });

    const rawText = message.content[0].type === 'text' ? message.content[0].text.trim() : '';

    // Extract JSON (Claude might wrap in ```json ... ```)
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return apiError('AI response could not be parsed', 500);

    const parsed = JSON.parse(jsonMatch[0]);
    if (!Array.isArray(parsed.sections)) return apiError('Invalid AI response format', 500);

    return apiOk({ sections: parsed.sections, adType, language });
  } catch (err: any) {
    if (err.name === 'ZodError')       return apiError(err.errors[0]?.message ?? 'Invalid input', 400);
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    console.error('[ai/copy]', err);
    return apiError('AI generation failed — check ANTHROPIC_API_KEY is set', 500);
  }
}
