import type { Metadata } from 'next';
import Link from 'next/link';
import { DEMO_CATEGORIES } from '@/lib/demoData';

export const metadata: Metadata = {
  title: 'Demo Websites by Category | GrowthMark',
  description: 'See how GrowthMark builds professional websites for restaurants, salons, clinics, gyms, clothing stores, and more. Live demos for every business category.',
};

const categoryColors: Record<string, string> = {
  restaurant:  'from-orange-500 to-amber-500',
  salon_spa:   'from-pink-500 to-rose-500',
  clinic:      'from-sky-500 to-emerald-500',
  gym_fitness: 'from-red-500 to-orange-500',
  coaching:    'from-violet-600 to-cyan-500',
  clothing:    'from-pink-500 to-amber-500',
  jewellery:   'from-amber-600 to-yellow-500',
  real_estate: 'from-blue-700 to-emerald-500',
  pharmacy:    'from-emerald-600 to-sky-500',
  furniture:   'from-amber-700 to-amber-500',
  electronics: 'from-blue-700 to-cyan-500',
  events:      'from-purple-600 to-pink-500',
};

export default function DemoPage() {
  return (
    <div style={{ fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", background: '#f8fafc', minHeight: '100vh' }}>

      {/* Header — sky blue gradient */}
      <div style={{ background: 'linear-gradient(135deg, #0EA5E9 0%, #0369A1 100%)', padding: '72px 20px 80px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 50% at 50% 30%, rgba(255,255,255,0.15) 0%, transparent 70%)' }} />
        <div style={{ position: 'relative', maxWidth: 720, margin: '0 auto' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.9)', border: '1px solid rgba(255,255,255,0.3)', padding: '5px 14px', borderRadius: 999, fontSize: 13, fontWeight: 600, textDecoration: 'none', marginBottom: 24 }}>
            ← Back to GrowthMark
          </Link>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.2)', color: '#fff', border: '1px solid rgba(255,255,255,0.35)', padding: '5px 14px', borderRadius: 999, fontSize: 13, fontWeight: 700, marginBottom: 20, marginLeft: 8 }}>
            🌐 Live Demos
          </div>
          <h1 style={{ fontSize: 'clamp(28px,5vw,52px)', fontWeight: 800, color: '#fff', lineHeight: 1.1, marginBottom: 16, letterSpacing: '-1px' }}>
            See Your Website{' '}
            <span style={{ background: 'linear-gradient(135deg, #BAE6FD, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Before You Sign Up
            </span>
          </h1>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.85)', maxWidth: 540, margin: '0 auto 36px', lineHeight: 1.7 }}>
            Click any category below to see a full, live sample website — exactly what your business website would look like on GrowthMark.
          </p>
          <Link href="/register" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#fff', color: '#0369A1', padding: '14px 28px', borderRadius: 12, fontWeight: 700, fontSize: 16, textDecoration: 'none', boxShadow: '0 6px 24px rgba(0,0,0,0.15)' }}>
            Get Your Free Website →
          </Link>
        </div>
      </div>

      {/* Category grid */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 20px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {DEMO_CATEGORIES.map(cat => {
            const gradClass = categoryColors[cat.slug] ?? 'from-sky-500 to-cyan-500';
            return (
              <Link
                key={cat.slug}
                href={`/demo/${cat.slug}`}
                style={{ display: 'block', textDecoration: 'none', background: '#ffffff', border: '1.5px solid #e2e8f0', borderRadius: 20, overflow: 'hidden', transition: 'all 0.25s', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
                className="demo-card"
              >
                <div style={{ height: 6 }} className={`bg-gradient-to-r ${gradClass}`} />
                <div style={{ padding: 24 }}>
                  <div style={{ fontSize: 48, marginBottom: 14 }}>{cat.emoji}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>{cat.label}</div>
                  <div style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6, marginBottom: 20 }}>{cat.description}</div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: '#f0f9ff', color: '#0369A1', border: '1px solid #BAE6FD', padding: '8px 16px', borderRadius: 10, fontSize: 13, fontWeight: 700 }}>
                    View Demo Website →
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div style={{ marginTop: 64, textAlign: 'center', background: '#f0f9ff', border: '1.5px solid #BAE6FD', borderRadius: 24, padding: '48px 32px' }}>
          <div style={{ fontSize: 36, marginBottom: 16 }}>🚀</div>
          <h2 style={{ fontSize: 'clamp(22px,3.5vw,34px)', fontWeight: 800, color: '#0f172a', marginBottom: 12 }}>
            Ready to Get Your Own Website?
          </h2>
          <p style={{ fontSize: 16, color: '#64748b', marginBottom: 32, maxWidth: 480, margin: '0 auto 32px' }}>
            Sign up in 2 minutes. Complete onboarding and your website goes live within 24 hours — no technical skills needed.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/register" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'linear-gradient(135deg, #0EA5E9, #0284C7)', color: '#fff', padding: '14px 28px', borderRadius: 12, fontWeight: 700, fontSize: 16, textDecoration: 'none', boxShadow: '0 6px 24px rgba(14,165,233,0.4)' }}>
              Start for Free →
            </Link>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#fff', color: '#0369A1', padding: '14px 28px', borderRadius: 12, fontWeight: 600, fontSize: 15, textDecoration: 'none', border: '1px solid #BAE6FD' }}>
              Learn More
            </Link>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .demo-card:hover { border-color: #0EA5E9 !important; transform: translateY(-4px); box-shadow: 0 20px 48px rgba(14,165,233,0.12) !important; }
      `}} />
    </div>
  );
}
