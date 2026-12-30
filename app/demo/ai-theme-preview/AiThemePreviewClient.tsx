'use client';
import { useState } from 'react';
import { Sparkles, Upload, X, Loader2, CheckCircle2, Palette, Type, Zap, RotateCcw, Globe, ExternalLink } from 'lucide-react';
import type { AiTheme } from '@/app/sites/[slug]/types';

/* ── Fake pre-generated themes to demo without a live API ── */
const DEMO_THEMES: Record<string, AiTheme> = {
  bakery: {
    palette: {
      primary:        '#C2410C',
      secondary:      '#F59E0B',
      accent:         '#FDE68A',
      background:     '#FFFBF5',
      backgroundDark: '#1C0A00',
      text:           '#1C0A00',
      textMuted:      '#78350F',
    },
    fontPreset:     'classic',
    fontUrl:        'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&display=swap',
    fontHeading:    'Playfair Display',
    fontBody:       'Source Serif 4',
    animationStyle: 'moderate',
    personality:    ['warm', 'traditional', 'food', 'earthy'],
    generatedAt:    '2026-12-25T10:00:00Z',
  },
  salon: {
    palette: {
      primary:        '#BE185D',
      secondary:      '#9333EA',
      accent:         '#F9A8D4',
      background:     '#FFF0F7',
      backgroundDark: '#1A0010',
      text:           '#1A0010',
      textMuted:      '#6B2050',
    },
    fontPreset:     'elegant',
    fontUrl:        'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Jost:wght@300;400;500;600&display=swap',
    fontHeading:    'Cormorant Garamond',
    fontBody:       'Jost',
    animationStyle: 'subtle',
    personality:    ['luxury', 'modern', 'health'],
    generatedAt:    '2026-12-25T10:00:00Z',
  },
  tech: {
    palette: {
      primary:        '#2563EB',
      secondary:      '#7C3AED',
      accent:         '#06B6D4',
      background:     '#F8FAFF',
      backgroundDark: '#050B1F',
      text:           '#050B1F',
      textMuted:      '#3730A3',
    },
    fontPreset:     'modern',
    fontUrl:        null as any,
    fontHeading:    'Space Grotesk',
    fontBody:       'Inter',
    animationStyle: 'dynamic',
    personality:    ['tech', 'modern', 'professional', 'cool'],
    generatedAt:    '2026-12-25T10:00:00Z',
  },
  restaurant: {
    palette: {
      primary:        '#16A34A',
      secondary:      '#CA8A04',
      accent:         '#FEF08A',
      background:     '#F7FFF7',
      backgroundDark: '#052E16',
      text:           '#052E16',
      textMuted:      '#166534',
    },
    fontPreset:     'playful',
    fontUrl:        'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap',
    fontHeading:    'Nunito',
    fontBody:       'Nunito',
    animationStyle: 'moderate',
    personality:    ['natural', 'food', 'vibrant', 'warm'],
    generatedAt:    '2026-12-25T10:00:00Z',
  },
};

const SAMPLE_PHOTOS = [
  { label: '🥐 Bakery', key: 'bakery',     emoji: '🥐', desc: 'Warm, golden pastries and wooden shelves' },
  { label: '💅 Salon',  key: 'salon',      emoji: '💅', desc: 'Pink & purple luxury beauty studio' },
  { label: '💻 Tech',   key: 'tech',       emoji: '💻', desc: 'Modern electronics showroom, blue LED' },
  { label: '🍛 Restaurant', key: 'restaurant', emoji: '🍛', desc: 'Fresh greens, earthy Indian kitchen' },
];

const ANIMATION_DESC: Record<string, string> = {
  subtle:   'Gentle fades, clean transitions — best for professional / corporate businesses',
  moderate: 'Smooth hover effects, mild 3D tilt — works for most businesses',
  dynamic:  'Full 3D tilt, particles, strong motion — great for vibrant, youthful brands',
};

export default function AiThemePreviewClient() {
  const [selected,  setSelected]  = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiTheme,   setAiTheme]   = useState<AiTheme | null>(null);
  const [applied,   setApplied]   = useState(false);

  function simulateAnalyze(key: string) {
    setSelected(key);
    setAiTheme(null);
    setApplied(false);
    setAnalyzing(true);
    setTimeout(() => {
      setAnalyzing(false);
      setAiTheme(DEMO_THEMES[key]);
    }, 2200);
  }

  function handleApply() {
    setApplied(true);
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Top bar */}
      <div style={{ background: 'linear-gradient(90deg, #7c3aed, #2563eb)', color: '#fff', padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
        <span>✨ AI Brand Theme — Dashboard Preview (simulated, no login needed)</span>
        <a href="/demo" style={{ color: '#fff', opacity: 0.8, fontSize: 12 }}>← All Demos</a>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>

        {/* Page header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>My Website</h1>
            <p style={{ fontSize: 13, color: '#64748b' }}>View and manage your business website.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#64748b', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: '6px 12px' }}>
            <Globe size={13} />
            <span>yourstore.growthmark.in</span>
            <ExternalLink size={11} />
          </div>
        </div>

        {/* AI Brand Theme card */}
        <div style={{
          background: 'linear-gradient(135deg, #faf5ff 0%, #eff6ff 100%)',
          border: '1px solid rgba(139,92,246,0.25)',
          borderRadius: 16, padding: 24, marginBottom: 20,
        }}>

          {/* Card header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 16, borderBottom: '1px solid rgba(139,92,246,0.15)', marginBottom: 20 }}>
            <div style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)', borderRadius: 10, padding: 8, display: 'flex' }}>
              <Sparkles size={16} color="#fff" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>AI Brand Theme</div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                Upload photos of your store — Claude AI will read the colors, vibe, and personality to design your entire website theme.
              </div>
            </div>
            {applied && (
              <span style={{ fontSize: 11, fontWeight: 700, background: '#ede9fe', color: '#6d28d9', padding: '3px 10px', borderRadius: 100 }}>✨ Active</span>
            )}
          </div>

          {/* Step 1: Choose a sample business type */}
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 12, color: '#475569', marginBottom: 12 }}>
              <strong>Step 1 —</strong> Pick a sample business (simulates uploading their store photos):
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
              {SAMPLE_PHOTOS.map(s => (
                <div
                  key={s.key}
                  onClick={() => !analyzing && simulateAnalyze(s.key)}
                  style={{
                    cursor: analyzing ? 'not-allowed' : 'pointer',
                    borderRadius: 14, border: `2px solid ${selected === s.key ? '#7c3aed' : '#e2e8f0'}`,
                    background: selected === s.key ? '#f5f3ff' : '#fff',
                    padding: '14px 10px', textAlign: 'center',
                    transition: 'all 0.2s',
                    opacity: analyzing && selected !== s.key ? 0.5 : 1,
                  }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{s.emoji}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#1e1b4b', marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontSize: 10, color: '#6b7280', lineHeight: 1.4 }}>{s.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <button
            onClick={() => selected && !analyzing && simulateAnalyze(selected)}
            disabled={!selected || analyzing}
            style={{
              width: '100%', padding: '11px 16px', borderRadius: 12,
              background: !selected || analyzing ? '#e2e8f0' : 'linear-gradient(135deg, #7c3aed, #2563eb)',
              color: !selected || analyzing ? '#94a3b8' : '#fff',
              border: 'none', cursor: !selected || analyzing ? 'not-allowed' : 'pointer',
              fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              marginBottom: 20, boxShadow: selected && !analyzing ? '0 4px 20px rgba(124,58,237,0.3)' : 'none',
              transition: 'all 0.25s',
            }}>
            {analyzing ? (
              <><span style={{ display: 'inline-block', animation: 'spin 1s linear infinite', fontSize: 15 }}>⏳</span> Claude is analysing your photos…</>
            ) : (
              <><Sparkles size={15} /> Generate AI Theme from Photos</>
            )}
          </button>

          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

          {/* Result */}
          {aiTheme && (
            <div style={{ background: '#fff', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 14, padding: 20 }}>

              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Sparkles size={14} color="#7c3aed" />
                <span style={{ fontWeight: 700, fontSize: 13, color: '#1e1b4b' }}>AI-Generated Theme</span>
                <div style={{ display: 'flex', gap: 5 }}>
                  {aiTheme.personality.map(tag => (
                    <span key={tag} style={{ fontSize: 10, fontWeight: 700, background: '#ede9fe', color: '#6d28d9', padding: '2px 8px', borderRadius: 100, textTransform: 'capitalize' }}>
                      {tag}
                    </span>
                  ))}
                </div>
                <button onClick={() => { setAiTheme(null); setApplied(false); }} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <RotateCcw size={10} /> Reset
                </button>
              </div>

              {/* Palette */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                  <Palette size={12} color="#64748b" />
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Color Palette</span>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {Object.entries(aiTheme.palette).map(([name, hex]) => (
                    <div key={name} style={{ textAlign: 'center' }}>
                      <div style={{ width: 42, height: 42, borderRadius: 10, background: hex, border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', marginBottom: 4 }} title={`${name}: ${hex}`} />
                      <div style={{ fontSize: 9, color: '#64748b', fontFamily: 'monospace' }}>{hex}</div>
                      <div style={{ fontSize: 8, color: '#94a3b8', textTransform: 'capitalize' }}>{name.replace(/([A-Z])/g, ' $1').trim()}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Font + Animation */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div style={{ background: '#fafafa', borderRadius: 10, padding: 14, border: '1px solid #f0eaff' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 10 }}>
                    <Type size={12} color="#64748b" />
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Fonts</span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#1e1b4b', marginBottom: 2 }}>{aiTheme.fontHeading}</div>
                  <div style={{ fontSize: 10, color: '#94a3b8', marginBottom: 8 }}>Headings</div>
                  <div style={{ fontSize: 13, color: '#374151' }}>{aiTheme.fontBody}</div>
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>Body text</div>
                </div>

                <div style={{ background: '#fafafa', borderRadius: 10, padding: 14, border: '1px solid #f0eaff' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 10 }}>
                    <Zap size={12} color="#64748b" />
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Animation</span>
                  </div>
                  <div style={{ display: 'flex', gap: 5, marginBottom: 8 }}>
                    {(['subtle', 'moderate', 'dynamic'] as const).map(level => (
                      <span key={level} style={{
                        fontSize: 10, padding: '3px 8px', borderRadius: 100, fontWeight: 700,
                        background: aiTheme.animationStyle === level ? '#7c3aed' : '#f1f5f9',
                        color: aiTheme.animationStyle === level ? '#fff' : '#64748b',
                      }}>
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </span>
                    ))}
                  </div>
                  <div style={{ fontSize: 10, color: '#6b7280', lineHeight: 1.5 }}>{ANIMATION_DESC[aiTheme.animationStyle]}</div>
                </div>
              </div>

              {/* Live preview bar */}
              <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(139,92,246,0.15)', marginBottom: 16 }}>
                {/* Dark hero */}
                <div style={{ padding: '16px 20px', background: `linear-gradient(135deg, ${aiTheme.palette.backgroundDark}, ${aiTheme.palette.primary}55)` }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
                    Your Business Name — Hero Section
                  </div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', marginBottom: 12 }}>
                    Your tagline and description will appear here with the AI-chosen font.
                  </div>
                  <div style={{ display: 'inline-flex', gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, padding: '6px 16px', borderRadius: 100, background: aiTheme.palette.primary, color: '#fff' }}>
                      Call to Action
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 600, padding: '6px 16px', borderRadius: 100, background: 'rgba(255,255,255,0.12)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)' }}>
                      WhatsApp Us
                    </span>
                  </div>
                </div>
                {/* Light body */}
                <div style={{ padding: '14px 20px', background: aiTheme.palette.background }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: aiTheme.palette.text, marginBottom: 4 }}>
                    Section Heading
                  </div>
                  <div style={{ fontSize: 12, color: aiTheme.palette.textMuted, lineHeight: 1.6, marginBottom: 10 }}>
                    Body text in your brand font across the whole website — product cards, descriptions, and more.
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {[aiTheme.palette.primary, aiTheme.palette.secondary, aiTheme.palette.accent, aiTheme.palette.backgroundDark].map((c, i) => (
                      <div key={i} style={{ width: 24, height: 24, borderRadius: 6, background: c, border: '1px solid rgba(0,0,0,0.08)' }} />
                    ))}
                    <span style={{ fontSize: 10, color: '#94a3b8' }}>Extracted from your photos</span>
                  </div>
                </div>
              </div>

              {/* Apply button */}
              <button
                onClick={handleApply}
                style={{
                  width: '100%', padding: '12px 16px', borderRadius: 12,
                  background: applied ? '#16a34a' : 'linear-gradient(135deg, #7c3aed, #2563eb)',
                  color: '#fff', border: 'none', cursor: 'pointer',
                  fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  boxShadow: '0 4px 20px rgba(124,58,237,0.3)', transition: 'all 0.3s',
                }}>
                {applied ? (
                  <><CheckCircle2 size={15} /> Theme applied to your website! Changes are live.</>
                ) : (
                  <>✨ Apply This Theme to My Website</>
                )}
              </button>

              {applied && (
                <p style={{ textAlign: 'center', fontSize: 12, color: '#16a34a', marginTop: 10 }}>
                  Your website now uses this AI-generated color palette, fonts, and animation style.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Rest of website page cards (collapsed/stub) */}
        {['Website Content', 'SEO & Search Appearance', 'Business Hours', 'Customer Testimonials', 'Analytics & Tracking'].map(title => (
          <div key={title} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '14px 20px', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{title}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>Click to expand and edit</div>
            </div>
            <div style={{ fontSize: 18, color: '#cbd5e1' }}>›</div>
          </div>
        ))}
      </div>
    </div>
  );
}
