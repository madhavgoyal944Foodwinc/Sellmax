/**
 * Helpers for applying an AI-generated theme inside a site template.
 *
 * Usage inside a template:
 *   const t = resolveTheme(site);
 *   // then: t.primary, t.bg, t.bgDark, t.text, t.fontHeading, etc.
 *   // and:  t.fontLinkTag  → inject as <link rel="stylesheet" href={t.fontLinkHref} />
 */

import type { SiteData, AiTheme } from './types';

export type ResolvedTheme = {
  primary:        string;
  secondary:      string;
  accent:         string;
  bg:             string;
  bgDark:         string;
  text:           string;
  textMuted:      string;
  fontHeading:    string;
  fontBody:       string;
  fontLinkHref:   string | null;   // null = already loaded (Space Grotesk + Inter)
  animationStyle: 'subtle' | 'moderate' | 'dynamic';
  tiltMax:        number;          // VanillaTilt max rotation
  transitionMs:   number;          // base transition duration in ms
  shadowStrength: number;          // 0-1 multiplier for box-shadow opacity
  aiActive:       boolean;
};

const DEFAULT_FONT_HREF = null; // Space Grotesk + Inter already in layout.tsx

export function resolveTheme(site: SiteData): ResolvedTheme {
  const ai: AiTheme | null = site.aiTheme ?? null;
  if (!ai) {
    return {
      primary:        site.primary,
      secondary:      site.secondary,
      accent:         '#10B981',
      bg:             '#ffffff',
      bgDark:         '#0f172a',
      text:           '#0f172a',
      textMuted:      '#475569',
      fontHeading:    'Space Grotesk',
      fontBody:       'Inter',
      fontLinkHref:   DEFAULT_FONT_HREF,
      animationStyle: 'moderate',
      tiltMax:        10,
      transitionMs:   300,
      shadowStrength: 1,
      aiActive:       false,
    };
  }

  const animMap = {
    subtle:   { tiltMax: 4,  transitionMs: 400, shadowStrength: 0.6 },
    moderate: { tiltMax: 10, transitionMs: 300, shadowStrength: 1.0 },
    dynamic:  { tiltMax: 18, transitionMs: 250, shadowStrength: 1.4 },
  };
  const anim = animMap[ai.animationStyle];

  // Space Grotesk + Inter are already loaded globally — no extra <link> needed
  const needsFontLink =
    ai.fontHeading !== 'Space Grotesk' && ai.fontBody !== 'Inter';

  return {
    primary:        ai.palette.primary,
    secondary:      ai.palette.secondary,
    accent:         ai.palette.accent,
    bg:             ai.palette.background,
    bgDark:         ai.palette.backgroundDark,
    text:           ai.palette.text,
    textMuted:      ai.palette.textMuted,
    fontHeading:    ai.fontHeading,
    fontBody:       ai.fontBody,
    fontLinkHref:   needsFontLink ? ai.fontUrl : null,
    animationStyle: ai.animationStyle,
    tiltMax:        anim.tiltMax,
    transitionMs:   anim.transitionMs,
    shadowStrength: anim.shadowStrength,
    aiActive:       true,
  };
}

/** Returns a hex color with given opacity as rgba string */
export function hexAlpha(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
