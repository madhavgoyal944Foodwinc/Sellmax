/**
 * Custom site for Spice Garden Mumbai (subdomain: spice-garden-mumbai)
 * Premium restaurant template — warm earthy tones, full-bleed hero.
 * Activate in client-sites/registry.ts
 */

import LeadForm from '@/app/sites/[slug]/LeadForm';
import VisitTracker from '@/app/sites/[slug]/VisitTracker';
import type { SiteData } from '@/app/sites/[slug]/types';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

export default function SpiceGardenTemplate({ site }: { site: SiteData }) {
  const primary   = '#D97706'; // warm amber for restaurant
  const secondary = '#059669'; // emerald accent
  const { waLink, slug } = site;

  const css = `
    #sg-site * { box-sizing: border-box; margin: 0; padding: 0; }
    #sg-site { font-family: 'Georgia', 'Times New Roman', serif; color: #1c1917; line-height: 1.6; background: #fffbf7; }
    #sg-site a { text-decoration: none; color: inherit; }
    #sg-site img { max-width: 100%; display: block; }

    /* ── Navbar ── */
    .sg-nav { position: sticky; top: 0; z-index: 100; background: rgba(255,251,247,0.97); backdrop-filter: blur(16px); border-bottom: 1px solid #e7e0d8; }
    .sg-nav-inner { max-width: 1200px; margin: 0 auto; padding: 0 24px; display: flex; align-items: center; justify-content: space-between; height: 68px; }
    .sg-brand { display: flex; align-items: center; gap: 12px; }
    .sg-brand-icon { width: 44px; height: 44px; border-radius: 12px; background: ${primary}; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 22px; }
    .sg-brand-name { font-size: 18px; font-weight: 700; color: #1c1917; }
    .sg-btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; border-radius: 8px; font-weight: 700; font-size: 13px; cursor: pointer; transition: all 0.2s; border: none; font-family: inherit; }
    .sg-btn-primary { background: ${primary}; color: #fff; box-shadow: 0 4px 16px ${primary}44; }
    .sg-btn-primary:hover { opacity: 0.88; transform: translateY(-1px); }
    .sg-btn-wa { background: #25D366; color: #fff; }

    /* ── Hero ── */
    .sg-hero { background: linear-gradient(135deg, #1c0a00 0%, #3d1a00 50%, #1c0a00 100%); padding: 90px 24px 100px; text-align: center; position: relative; overflow: hidden; }
    .sg-hero::before { content: '🍛'; font-size: 240px; position: absolute; opacity: 0.04; top: 50%; left: 50%; transform: translate(-50%,-50%); pointer-events: none; }
    .sg-hero::after { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse 60% 80% at 50% 50%, ${primary}22 0%, transparent 60%); }
    .sg-hero-inner { max-width: 780px; margin: 0 auto; position: relative; z-index: 1; }
    .sg-hero-badge { display: inline-flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: #fde68a; padding: 6px 16px; border-radius: 100px; font-size: 12px; font-weight: 700; margin-bottom: 24px; letter-spacing: 1px; text-transform: uppercase; }
    .sg-hero h1 { font-size: clamp(2.4rem,6vw,4.5rem); font-weight: 700; color: #fef9f0; line-height: 1.1; margin-bottom: 1rem; }
    .sg-hero h1 em { font-style: italic; color: #fcd34d; }
    .sg-hero p { font-size: 1.1rem; color: rgba(254,249,240,0.78); margin-bottom: 2.5rem; max-width: 540px; margin-left: auto; margin-right: auto; }
    .sg-hero-actions { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
    .sg-cta { padding: 15px 32px; border-radius: 8px; font-weight: 700; font-size: 15px; cursor: pointer; transition: all 0.25s; display: inline-flex; align-items: center; gap: 8px; border: none; font-family: inherit; }
    .sg-cta-primary { background: ${primary}; color: #fff; box-shadow: 0 6px 24px ${primary}55; }
    .sg-cta-primary:hover { transform: translateY(-2px); box-shadow: 0 10px 32px ${primary}66; }
    .sg-cta-outline { background: rgba(255,255,255,0.1); color: #fef9f0; border: 1.5px solid rgba(255,255,255,0.3); }
    .sg-cta-outline:hover { background: rgba(255,255,255,0.18); }

    /* ── Divider ── */
    .sg-divider { height: 1px; background: linear-gradient(90deg,transparent,#d6c9bb,transparent); }

    /* ── Sections ── */
    .sg-section { padding: 80px 24px; }
    .sg-section-warm { background: #fdf8f3; }
    .sg-container { max-width: 1200px; margin: 0 auto; }
    .sg-section-eyebrow { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: ${primary}; margin-bottom: 10px; font-family: system-ui, sans-serif; }
    .sg-section-title { font-size: clamp(1.6rem,3.5vw,2.6rem); font-weight: 700; color: #1c1917; margin-bottom: 12px; }
    .sg-section-desc { font-size: 15px; color: #6b5e53; max-width: 540px; font-family: system-ui, sans-serif; }

    /* ── Menu grid ── */
    .sg-menu-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(240px,1fr)); gap: 24px; margin-top: 44px; }
    .sg-menu-card { background: #fff; border: 1.5px solid #e7e0d8; border-radius: 16px; overflow: hidden; transition: all 0.3s; }
    .sg-menu-card:hover { transform: translateY(-6px); box-shadow: 0 20px 40px rgba(0,0,0,0.1); border-color: ${primary}66; }
    .sg-menu-img { height: 190px; width: 100%; object-fit: cover; }
    .sg-menu-placeholder { height: 190px; background: linear-gradient(135deg,${primary}14,#92400e18); display: flex; align-items: center; justify-content: center; font-size: 56px; }
    .sg-menu-body { padding: 18px 20px; }
    .sg-menu-name { font-size: 16px; font-weight: 700; color: #1c1917; margin-bottom: 5px; }
    .sg-menu-desc { font-size: 13px; color: #6b5e53; margin-bottom: 10px; line-height: 1.5; font-family: system-ui, sans-serif; }
    .sg-menu-price { font-size: 17px; font-weight: 800; color: ${primary}; font-family: system-ui, sans-serif; }

    /* ── About ── */
    .sg-about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center; }
    .sg-about-visual { background: #1c0a00; border-radius: 24px; padding: 48px 36px; text-align: center; position: relative; overflow: hidden; }
    .sg-about-visual::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 50% 50%, ${primary}20 0%, transparent 65%); }
    .sg-about-icon { font-size: 72px; position: relative; z-index: 1; margin-bottom: 20px; }
    .sg-about-name { font-size: 22px; font-weight: 700; color: #fef9f0; position: relative; z-index: 1; margin-bottom: 6px; }
    .sg-about-loc { font-size: 13px; color: #92400e; position: relative; z-index: 1; }
    .sg-feat-list { display: flex; flex-direction: column; gap: 14px; margin-top: 28px; }
    .sg-feat { display: flex; align-items: flex-start; gap: 14px; }
    .sg-feat-icon { width: 40px; height: 40px; border-radius: 10px; background: ${primary}14; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
    .sg-feat-text { font-size: 14px; color: #44322b; line-height: 1.5; font-family: system-ui, sans-serif; }
    .sg-feat-text strong { color: #1c1917; display: block; font-size: 15px; margin-bottom: 2px; }

    /* ── Booking ── */
    .sg-booking-grid { display: grid; grid-template-columns: 1fr 1.3fr; gap: 60px; align-items: start; }
    .sg-form-wrap { background: #fff; border: 1.5px solid #e7e0d8; border-radius: 20px; padding: 32px; box-shadow: 0 8px 40px rgba(0,0,0,0.06); }

    /* ── Footer ── */
    .sg-footer { background: #1c0a00; color: #92400e; padding: 48px 24px; }
    .sg-footer-inner { max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px; }
    .sg-footer-name { font-size: 18px; font-weight: 700; color: #fef9f0; margin-bottom: 4px; }
    .sg-footer-copy { font-size: 12px; color: #57534e; }
    .sg-footer-copy a { color: ${primary}; }

    /* ── Float ── */
    .sg-wa-float { position: fixed; bottom: 24px; right: 24px; z-index: 999; }
    .sg-wa-btn { display: flex; align-items: center; gap: 10px; background: #25D366; color: #fff; padding: 13px 20px; border-radius: 999px; font-weight: 700; font-size: 14px; box-shadow: 0 4px 20px rgba(37,211,102,0.4); transition: all 0.2s; font-family: system-ui, sans-serif; }
    .sg-wa-btn:hover { transform: translateY(-2px); }

    @media (max-width: 1024px) {
      .sg-about-grid { grid-template-columns: 1fr; }
      .sg-booking-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 768px) {
      .sg-about-visual { display: none; }
    }
    @media (max-width: 480px) {
      .sg-section { padding: 56px 16px; }
      .sg-menu-grid { grid-template-columns: 1fr; }
    }
  `;

  return (
    <div id="sg-site">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <VisitTracker slug={slug} />

      {/* NAV */}
      <nav className="sg-nav">
        <div className="sg-nav-inner">
          <div className="sg-brand">
            {site.logoUrl
              ? <img src={site.logoUrl} alt={site.businessName} style={{ width: 44, height: 44, borderRadius: 12, objectFit: 'cover' }} />
              : <div className="sg-brand-icon">🍛</div>}
            <span className="sg-brand-name">{site.businessName}</span>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {site.phone && <a href={`tel:${site.phone}`} className="sg-btn" style={{ background: 'transparent', color: '#1c1917', border: '1.5px solid #d6c9bb' }}>📞 Call</a>}
            {waLink && (
              <a href={waLink} target="_blank" rel="noopener" className="sg-btn sg-btn-wa">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
                WhatsApp
              </a>
            )}
            <a href="#booking" className="sg-btn sg-btn-primary">Book Table</a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="sg-hero">
        <div className="sg-hero-inner">
          <div className="sg-hero-badge">🍽️ Authentic Indian Cuisine</div>
          <h1>{site.businessName}<br /><em>Fine Dining</em></h1>
          <p>{site.tagline ?? `Experience authentic flavors of India in ${site.city}. Fresh ingredients, traditional recipes, unforgettable taste.`}</p>
          <div className="sg-hero-actions">
            <a href="#booking" className="sg-cta sg-cta-primary">🍽️ Book a Table</a>
            {waLink && (
              <a href={waLink} target="_blank" rel="noopener" className="sg-cta sg-cta-outline">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
                Order via WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>

      {/* MENU */}
      {site.products.length > 0 && (
        <>
          <div className="sg-divider" />
          <section className="sg-section">
            <div className="sg-container">
              <div className="sg-section-eyebrow">Our Menu</div>
              <div className="sg-section-title">Popular Dishes</div>
              <div className="sg-section-desc" style={{ fontFamily: 'system-ui, sans-serif' }}>Crafted with fresh ingredients and time-tested recipes.</div>
              <div className="sg-menu-grid">
                {site.products.map(p => (
                  <div key={p.id} className="sg-menu-card">
                    {p.imageUrl
                      ? <img src={p.imageUrl} alt={p.name} className="sg-menu-img" />
                      : <div className="sg-menu-placeholder">🍲</div>}
                    <div className="sg-menu-body">
                      <div className="sg-menu-name">{p.name}</div>
                      {p.description && <div className="sg-menu-desc">{p.description}</div>}
                      {p.price && <div className="sg-menu-price">₹{Number(p.price).toLocaleString('en-IN')}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* ABOUT */}
      <div className="sg-divider" />
      <section className="sg-section sg-section-warm">
        <div className="sg-container">
          <div className="sg-about-grid">
            <div>
              <div className="sg-section-eyebrow">Our Story</div>
              <div className="sg-section-title">Why Dine With Us?</div>
              {site.description && <p style={{ fontSize: 15, color: '#6b5e53', lineHeight: 1.8, margin: '14px 0', fontFamily: 'system-ui, sans-serif' }}>{site.description}</p>}
              {site.usp && <p style={{ fontSize: 15, color: '#44322b', fontWeight: 600, lineHeight: 1.7, fontFamily: 'system-ui, sans-serif' }}>{site.usp}</p>}
              <div className="sg-feat-list" style={{ marginTop: 28 }}>
                {[
                  ['🌿', 'Fresh Ingredients', 'Locally sourced, fresh produce used every day.'],
                  ['👨‍🍳', 'Expert Chefs', 'Trained in authentic regional Indian cuisine.'],
                  ['🏠', 'Comfortable Ambience', `Cozy dine-in experience in the heart of ${site.city}.`],
                  ['🚀', 'Quick Service', 'Hot food served fast — no long waits.'],
                ].map(([icon, title, desc]) => (
                  <div key={title as string} className="sg-feat">
                    <div className="sg-feat-icon">{icon}</div>
                    <div className="sg-feat-text">
                      <strong>{title}</strong>
                      {desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="sg-about-visual">
              <div className="sg-about-icon">🍛</div>
              <div className="sg-about-name">{site.businessName}</div>
              <div className="sg-about-loc">📍 {site.city}, {site.state}</div>
              {site.phone && (
                <a href={`tel:${site.phone}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 24, padding: '11px 24px', background: primary, color: '#fff', borderRadius: 10, fontSize: 14, fontWeight: 700, fontFamily: 'system-ui, sans-serif', position: 'relative', zIndex: 1 }}>
                  📞 Reserve a Table
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* BOOKING */}
      <div className="sg-divider" />
      <section id="booking" className="sg-section">
        <div className="sg-container">
          <div className="sg-booking-grid">
            <div>
              <div className="sg-section-eyebrow">Make a Reservation</div>
              <div className="sg-section-title">Book Your Table</div>
              <p style={{ fontSize: 15, color: '#6b5e53', lineHeight: 1.7, margin: '14px 0 24px', fontFamily: 'system-ui, sans-serif' }}>
                Reserve your spot now. Walk-ins welcome but booking ensures your preferred time.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {site.phone && (
                  <a href={`tel:${site.phone}`} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 10, background: `${primary}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>📞</div>
                    <div>
                      <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', fontFamily: 'system-ui, sans-serif' }}>Phone</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: '#1c1917', fontFamily: 'system-ui, sans-serif' }}>{site.phone}</div>
                    </div>
                  </a>
                )}
                {site.address && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 10, background: `${primary}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>📍</div>
                    <div>
                      <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', fontFamily: 'system-ui, sans-serif' }}>Address</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: '#1c1917', fontFamily: 'system-ui, sans-serif' }}>{site.address}, {site.city}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="sg-form-wrap">
              <div style={{ fontSize: 17, fontWeight: 700, color: '#1c1917', marginBottom: 20 }}>📩 Quick Booking Enquiry</div>
              <LeadForm slug={slug} primaryColor={primary} phone={site.phone} />
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="sg-footer">
        <div className="sg-footer-inner">
          <div>
            <div className="sg-footer-name">{site.businessName}</div>
            <div style={{ fontSize: 13, color: '#78716c', marginTop: 4 }}>📍 {site.city}, {site.state}</div>
          </div>
          <div className="sg-footer-copy">
            © {new Date().getFullYear()} {site.businessName}. All rights reserved.<br />
            Powered by <a href="https://sellmax.in" target="_blank" rel="noopener">SellMax</a>
          </div>
        </div>
      </footer>

      {waLink && (
        <div className="sg-wa-float">
          <a href={waLink} target="_blank" rel="noopener" className="sg-wa-btn">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
            WhatsApp Order
          </a>
        </div>
      )}
    </div>
  );
}
