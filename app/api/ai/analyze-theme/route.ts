import { NextRequest } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { getClientFromSession } from '@/lib/auth';
import { apiError, apiOk } from '@/lib/utils';
import type { AiTheme } from '@/app/sites/[slug]/types';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ── Font presets shipped with their Google Fonts URL ──────────────────
export const FONT_PRESETS: Record<string, { heading: string; body: string; url: string }> = {
  modern:  {
    heading: 'Space Grotesk',
    body:    'Inter',
    url:     'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700;800;900&family=Inter:wght@400;500;600&display=swap',
  },
  classic: {
    heading: 'Playfair Display',
    body:    'Source Serif 4',
    url:     'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&display=swap',
  },
  playful: {
    heading: 'Nunito',
    body:    'Nunito',
    url:     'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap',
  },
  minimal: {
    heading: 'DM Sans',
    body:    'DM Sans',
    url:     'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,700&display=swap',
  },
  elegant: {
    heading: 'Cormorant Garamond',
    body:    'Jost',
    url:     'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Jost:wght@300;400;500;600&display=swap',
  },
  bold:    {
    heading: 'Montserrat',
    body:    'Open Sans',
    url:     'https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&family=Open+Sans:wght@400;600&display=swap',
  },
};

const SYSTEM_PROMPT = `You are a world-class brand designer and color theorist specialising in Indian small business websites. Your job is to analyse business photos and extract a precise, beautiful, on-brand color palette and design style.

When given photos of a business (storefront, interior, products, branding), you will return a JSON object with:
1. An exact 7-color palette (hex codes only, no RGB, no names)
2. A font personality preset
3. An animation level
4. 2-4 personality tags

RULES:
- Primary should be the most distinctive, vibrant color suitable for buttons/CTAs
- Background should be very light — never use a dark color for background
- BackgroundDark is the dark version for hero sections / footer
- Text must have high contrast on Background (WCAG AA minimum)
- FontPreset must be exactly one of: modern, classic, playful, minimal, elegant, bold
- AnimationStyle must be exactly one of: subtle, moderate, dynamic
- Personality tags must be from: luxury, rustic, vibrant, minimal, warm, cool, traditional, modern, playful, professional, earthy, festive, industrial, natural, tech, food, health, spiritual

Respond ONLY with valid JSON. No markdown, no explanation.`;

const USER_PROMPT = (businessName: string, category: string, city: string) => `
Analyse these photos of "${businessName}", a ${category.replace(/_/g, ' ')} business in ${city}, India.

Extract a complete brand theme that feels authentic to what you see in the photos.

Return this exact JSON structure:
{
  "palette": {
    "primary":        "#hex",
    "secondary":      "#hex",
    "accent":         "#hex",
    "background":     "#hex",
    "backgroundDark": "#hex",
    "text":           "#hex",
    "textMuted":      "#hex"
  },
  "fontPreset":     "modern|classic|playful|minimal|elegant|bold",
  "animationStyle": "subtle|moderate|dynamic",
  "personality":    ["tag1", "tag2"]
}`;

export async function POST(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();

    const { photoUrls } = await req.json() as { photoUrls: string[] };

    if (!Array.isArray(photoUrls) || photoUrls.length === 0)
      return apiError('No photo URLs provided', 400);

    if (photoUrls.length > 5)
      return apiError('Maximum 5 photos allowed', 400);

    // Build Claude vision message content — one image_url block per photo
    const imageBlocks: Anthropic.ImageBlockParam[] = photoUrls.map(url => ({
      type:   'image',
      source: { type: 'url', url },
    }));

    const message = await anthropic.messages.create({
      model:      'claude-sonnet-4-6',
      max_tokens: 1024,
      system:     SYSTEM_PROMPT,
      messages: [{
        role:    'user',
        content: [
          ...imageBlocks,
          {
            type: 'text',
            text: USER_PROMPT(client.businessName, client.category, client.city),
          },
        ],
      }],
    });

    const rawText = message.content[0].type === 'text' ? message.content[0].text.trim() : '';
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return apiError('AI response could not be parsed', 500);

    const parsed = JSON.parse(jsonMatch[0]);

    // Validate & normalise
    const fontPreset = FONT_PRESETS[parsed.fontPreset] ? parsed.fontPreset : 'modern';
    const font = FONT_PRESETS[fontPreset];

    const aiTheme: AiTheme = {
      palette: {
        primary:        parsed.palette?.primary        ?? '#0EA5E9',
        secondary:      parsed.palette?.secondary      ?? '#F59E0B',
        accent:         parsed.palette?.accent         ?? '#10B981',
        background:     parsed.palette?.background     ?? '#ffffff',
        backgroundDark: parsed.palette?.backgroundDark ?? '#0f172a',
        text:           parsed.palette?.text           ?? '#0f172a',
        textMuted:      parsed.palette?.textMuted      ?? '#475569',
      },
      fontPreset:     fontPreset as AiTheme['fontPreset'],
      fontUrl:        font.url,
      fontHeading:    font.heading,
      fontBody:       font.body,
      animationStyle: (['subtle', 'moderate', 'dynamic'].includes(parsed.animationStyle)
        ? parsed.animationStyle : 'moderate') as AiTheme['animationStyle'],
      personality:    Array.isArray(parsed.personality) ? parsed.personality.slice(0, 4) : [],
      generatedAt:    new Date().toISOString(),
    };

    return apiOk({ aiTheme });

  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    console.error('[ai/analyze-theme]', err);
    return apiError('Theme analysis failed — check ANTHROPIC_API_KEY', 500);
  }
}
