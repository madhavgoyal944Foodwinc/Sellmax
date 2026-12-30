/**
 * Custom site for Sharma Electronics (subdomain: sharma-electronics)
 * Premium electronics store template — dark-accent hero, modern product grid.
 * Activate in client-sites/registry.ts
 */

import LeadForm from '@/app/sites/[slug]/LeadForm';
import VisitTracker from '@/app/sites/[slug]/VisitTracker';
import type { SiteData } from '@/app/sites/[slug]/types';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

export default function SharmaElectronicsTemplate({ site }: { site: SiteData }) {
  const primary   = site.primary   || '#0EA5E9';
  const secondary = site.secondary || '#F59E0B';
  const { waLink, slug } = site;

  const css = `
    #se-site * { box-sizing: border-box; margin: 0; padding: 0; }
    #se-site { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: #1e293b; line-height: 1.6; background: #ffffff; }
    #se-site a { text-decoration: none; color: inherit; }
    #se-site img { max-width: 100%; display: block; }

    /* ── Navbar ── */
    .se-nav { position: sticky; top: 0; z-index: 100; background: rgba(15,23,42,0.97); backdrop-filter: blur(16px); border-bottom: 1px solid rgba(255,255,255,0.08); }
    .se-nav-inner { max-width: 1200px; margin: 0 auto; padding: 0 24px; display: flex; align-items: center; justify-content: space-between; height: 70px; }
    .se-brand { display: flex; align-items: center; gap: 12px; }
    .se-brand-icon { width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg,${primary},${primary}bb); display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 900; font-size: 20px; }
    .se-brand-name { font-size: 18px; font-weight: 800; color: #f1f5f9; letter-spacing: -0.3px; }
    .se-brand-tag { font-size: 11px; color: #64748b; font-weight: 500; }
    .se-nav-actions { display: flex; gap: 10px; }
    .se-btn { display: inline-flex; align-items: center; gap: 8px; padding: 9px 20px; border-radius: 8px; font-weight: 700; font-size: 13px; cursor: pointer; transition: all 0.2s; border: none; }
    .se-btn-primary { background: ${primary}; color: #fff; }
    .se-btn-primary:hover { opacity: 0.88; transform: translateY(-1px); }
    .se-btn-wa { background: #25D366; color: #fff; }
    .se-btn-wa:hover { opacity: 0.9; }
    .se-btn-ghost { background: rgba(255,255,255,0.08); color: #cbd5e1; border: 1px solid rgba(255,255,255,0.1); }
    .se-btn-ghost:hover { background: rgba(255,255,255,0.14); color: #f1f5f9; }

    /* ── Hero ── */
    .se-hero { background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0c1a2e 100%); padding: 80px 24px 100px; overflow: hidden; position: relative; }
    .se-hero::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse 60% 80% at 70% 50%, ${primary}18 0%, transparent 60%); }
    .se-hero::after { content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, ${primary}44, transparent); }
    .se-hero-inner { max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; position: relative; z-index: 1; }
    .se-hero-badge { display: inline-flex; align-items: center; gap: 8px; background: ${primary}22; border: 1px solid ${primary}44; color: ${primary}; padding: 5px 14px; border-radius: 100px; font-size: 12px; font-weight: 700; margin-bottom: 20px; }
    .se-hero-badge span { width: 7px; height: 7px; border-radius: 50%; background: ${primary}; display: inline-block; animation: sePulse 2s infinite; }
    @keyframes sePulse { 0%,100%{opacity:1;transform:scale(1);} 50%{opacity:0.5;transform:scale(1.4);} }
    .se-hero h1 { font-size: clamp(2.2rem,5vw,3.6rem); font-weight: 900; color: #f8fafc; line-height: 1.1; margin-bottom: 1.2rem; letter-spacing: -0.5px; }
    .se-hero h1 em { font-style: normal; color: ${primary}; }
    .se-hero p { font-size: 1.05rem; color: #94a3b8; line-height: 1.75; margin-bottom: 2rem; max-width: 460px; }
    .se-hero-actions { display: flex; gap: 12px; flex-wrap: wrap; }
    .se-cta { padding: 14px 28px; border-radius: 10px; font-weight: 700; font-size: 15px; cursor: pointer; transition: all 0.25s; display: inline-flex; align-items: center; gap: 8px; border: none; }
    .se-cta-primary { background: ${primary}; color: #fff; box-shadow: 0 4px 20px ${primary}44; }
    .se-cta-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 28px ${primary}55; }
    .se-cta-ghost { background: rgba(255,255,255,0.08); color: #f1f5f9; border: 1px solid rgba(255,255,255,0.15); backdrop-filter: blur(8px); }
    .se-cta-ghost:hover { background: rgba(255,255,255,0.14); }
    .se-hero-visual { position: relative; }
    .se-hero-card { background: rgba(255,255,255,0.05); backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.12); border-radius: 20px; padding: 32px; }
    .se-hero-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .se-stat-box { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 20px; text-align: center; }
    .se-stat-num { font-size: 2rem; font-weight: 900; color: ${primary}; }
    .se-stat-lbl { font-size: 12px; color: #64748b; margin-top: 4px; font-weight: 500; }
    .se-hero-trust { display: flex; align-items: center; gap: 10px; margin-top: 20px; }
    .se-trust-avatars { display: flex; }
    .se-av { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg,${primary},${secondary}); border: 2px solid #0f172a; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 11px; font-weight: 700; margin-left: -8px; }
    .se-av:first-child { margin-left: 0; }
    .se-trust-text { font-size: 13px; color: #64748b; }
    .se-trust-text strong { color: #cbd5e1; }

    /* ── Trust bar ── */
    .se-trust-bar { background: #f8fafc; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; padding: 20px 24px; }
    .se-trust-inner { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-around; flex-wrap: wrap; gap: 16px; }
    .se-trust-item { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 600; color: #334155; }
    .se-trust-icon { font-size: 20px; }

    /* ── Section base ── */
    .se-section { padding: 80px 24px; }
    .se-section-alt { background: #f8fafc; }
    .se-container { max-width: 1200px; margin: 0 auto; }
    .se-section-label { display: inline-block; font-size: 11px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase; color: ${primary}; background: ${primary}12; border: 1px solid ${primary}25; padding: 4px 12px; border-radius: 100px; margin-bottom: 12px; }
    .se-section-title { font-size: clamp(1.6rem,3.5vw,2.4rem); font-weight: 900; color: #0f172a; margin-bottom: 12px; line-height: 1.2; }
    .se-section-desc { font-size: 15px; color: #64748b; max-width: 540px; }

    /* ── Products grid ── */
    .se-products-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(240px,1fr)); gap: 20px; margin-top: 44px; }
    .se-product-card { background: #fff; border: 1.5px solid #e2e8f0; border-radius: 16px; overflow: hidden; transition: all 0.3s cubic-bezier(0.23,1,0.32,1); position: relative; }
    .se-product-card:hover { transform: translateY(-8px); box-shadow: 0 24px 48px rgba(0,0,0,0.1); border-color: ${primary}55; }
    .se-product-card:hover .se-product-img-wrap { transform: scale(1.03); }
    .se-product-img-wrap { overflow: hidden; height: 200px; transition: transform 0.4s; }
    .se-product-img-wrap img { width: 100%; height: 100%; object-fit: cover; }
    .se-product-img-placeholder { width: 100%; height: 100%; background: linear-gradient(135deg,${primary}14,${secondary}18); display: flex; align-items: center; justify-content: center; font-size: 48px; }
    .se-product-body { padding: 18px 20px; }
    .se-product-name { font-size: 15px; font-weight: 700; color: #0f172a; margin-bottom: 5px; }
    .se-product-desc { font-size: 13px; color: #64748b; margin-bottom: 12px; line-height: 1.5; }
    .se-product-footer { display: flex; align-items: center; justify-content: space-between; }
    .se-product-price { font-size: 18px; font-weight: 900; color: ${primary}; }
    .se-enquire-btn { font-size: 12px; font-weight: 700; color: ${primary}; background: ${primary}10; border: 1px solid ${primary}25; padding: 5px 12px; border-radius: 8px; cursor: pointer; transition: all 0.2s; }
    .se-enquire-btn:hover { background: ${primary}; color: #fff; }

    /* ── About ── */
    .se-about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center; }
    .se-about-visual { background: linear-gradient(135deg,#0f172a 0%,#1e293b 100%); border-radius: 24px; padding: 48px 36px; position: relative; overflow: hidden; }
    .se-about-visual::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 80% 20%, ${primary}20 0%, transparent 60%); }
    .se-about-visual-icon { font-size: 64px; margin-bottom: 20px; position: relative; z-index: 1; }
    .se-about-visual-name { font-size: 22px; font-weight: 900; color: #f1f5f9; margin-bottom: 6px; position: relative; z-index: 1; }
    .se-about-visual-loc { font-size: 14px; color: #64748b; position: relative; z-index: 1; }
    .se-about-badges { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 24px; position: relative; z-index: 1; }
    .se-badge { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); color: #cbd5e1; padding: 6px 14px; border-radius: 100px; font-size: 12px; font-weight: 600; }
    .se-about-highlights { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 28px; }
    .se-highlight { display: flex; align-items: flex-start; gap: 12px; padding: 14px; background: #fff; border-radius: 12px; border: 1.5px solid #e2e8f0; }
    .se-highlight-icon { width: 34px; height: 34px; border-radius: 8px; background: ${primary}14; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
    .se-highlight-text { font-size: 13px; font-weight: 600; color: #334155; }

    /* ── Contact ── */
    .se-contact-grid { display: grid; grid-template-columns: 1fr 1.3fr; gap: 60px; align-items: start; }
    .se-contact-info h2 { font-size: clamp(1.5rem,3vw,2rem); font-weight: 900; color: #0f172a; margin-bottom: 12px; }
    .se-contact-items { display: flex; flex-direction: column; gap: 14px; margin-top: 24px; }
    .se-contact-item { display: flex; align-items: center; gap: 14px; }
    .se-contact-icon { width: 42px; height: 42px; border-radius: 12px; background: ${primary}14; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
    .se-contact-label { font-size: 11px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
    .se-contact-val { font-size: 15px; font-weight: 700; color: #0f172a; }
    .se-form-wrap { background: #fff; border: 1.5px solid #e2e8f0; border-radius: 20px; padding: 32px; box-shadow: 0 8px 40px rgba(0,0,0,0.06); }
    .se-form-title { font-size: 17px; font-weight: 800; color: #0f172a; margin-bottom: 20px; }

    /* ── Footer ── */
    .se-footer { background: #0f172a; color: #64748b; padding: 48px 24px 32px; }
    .se-footer-inner { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap; padding-bottom: 32px; border-bottom: 1px solid rgba(255,255,255,0.06); }
    .se-footer-name { font-size: 18px; font-weight: 900; color: #f1f5f9; margin-bottom: 4px; }
    .se-footer-loc { font-size: 13px; color: #475569; }
    .se-footer-bottom { max-width: 1200px; margin: 24px auto 0; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
    .se-footer-copy { font-size: 12px; color: #334155; }
    .se-footer-copy a { color: ${primary}; }

    /* ── WhatsApp float ── */
    .se-wa-float { position: fixed; bottom: 24px; right: 24px; z-index: 999; }
    .se-wa-btn { display: flex; align-items: center; gap: 10px; background: #25D366; color: #fff; padding: 13px 20px; border-radius: 999px; font-weight: 700; font-size: 14px; box-shadow: 0 4px 20px rgba(37,211,102,0.4); transition: all 0.2s; }
    .se-wa-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(37,211,102,0.5); }

    @media (max-width: 1024px) {
      .se-hero-inner { grid-template-columns: 1fr; }
      .se-about-grid { grid-template-columns: 1fr; }
      .se-contact-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 768px) {
      .se-hero h1 { font-size: 2.4rem; }
      .se-hero-stats { grid-template-columns: 1fr 1fr; }
      .se-about-highlights { grid-template-columns: 1fr; }
      .se-about-visual { display: none; }
      .se-nav-actions .se-btn-ghost { display: none; }
      .se-footer-inner { flex-direction: column; align-items: flex-start; }
      .se-footer-bottom { flex-direction: column; }
    }
    @media (max-width: 480px) {
      .se-section { padding: 56px 16px; }
      .se-products-grid { grid-template-columns: 1fr; }
    }
  `;

  return (
    <div id="se-site">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <VisitTracker slug={slug} />

      {/* NAV */}
      <nav className="se-nav">
        <div className="se-nav-inner">
          <div className="se-brand">
            {site.logoUrl
              ? <img src={site.logoUrl} alt={site.businessName} style={{ width: 44, height: 44, borderRadius: 12, objectFit: 'cover' }} />
              : <div className="se-brand-icon">💻</div>}
            <div>
              <div className="se-brand-name">{site.businessName}</div>
              <div className="se-brand-tag">📍 {site.city}</div>
            </div>
          </div>
          <div className="se-nav-actions">
            {site.phone && <a href={`tel:${site.phone}`} className="se-btn se-btn-ghost">📞 {site.phone}</a>}
            {waLink && (
              <a href={waLink} target="_blank" rel="noopener" className="se-btn se-btn-wa">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
                WhatsApp
              </a>
            )}
            <a href="#contact" className="se-btn se-btn-primary">Get Quote</a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="se-hero">
        <div className="se-hero-inner">
          <div>
            <div className="se-hero-badge"><span></span>Trusted Electronics Store</div>
            <h1>
              {site.businessName}<br />
              <em>Your Tech Partner</em>
            </h1>
            <p>{site.tagline ?? site.description ?? `Best quality electronics, genuine brands, expert advice. Visit us in ${site.city}.`}</p>
            <div className="se-hero-actions">
              <a href="#products" className="se-cta se-cta-primary">Browse Products ↓</a>
              {waLink && (
                <a href={waLink} target="_blank" rel="noopener" className="se-cta se-cta-ghost">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
                  Quick Enquiry
                </a>
              )}
            </div>
            <div className="se-hero-trust" style={{ marginTop: 28 }}>
              <div className="se-trust-avatars">
                {['R','P','A','S'].map((l,i) => <div key={i} className="se-av">{l}</div>)}
              </div>
              <div className="se-trust-text"><strong>500+</strong> happy customers</div>
            </div>
          </div>

          <div className="se-hero-visual">
            <div className="se-hero-card">
              <div className="se-section-label" style={{ marginBottom: 20 }}>Store Highlights</div>
              <div className="se-hero-stats">
                {[
                  { num: '500+', lbl: 'Happy Customers' },
                  { num: '50+', lbl: 'Brands Available' },
                  { num: '10+', lbl: 'Years of Service' },
                  { num: '100%', lbl: 'Genuine Products' },
                ].map((s, i) => (
                  <div key={i} className="se-stat-box">
                    <div className="se-stat-num">{s.num}</div>
                    <div className="se-stat-lbl">{s.lbl}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <div className="se-trust-bar">
        <div className="se-trust-inner">
          {[
            { icon: '✅', text: 'Genuine Products Only' },
            { icon: '🔧', text: 'Expert After-Sales Support' },
            { icon: '🚚', text: 'Fast Local Delivery' },
            { icon: '💳', text: 'All Payment Modes' },
            { icon: '🏪', text: `Serving ${site.city} Since 10+ Years` },
          ].map((item, i) => (
            <div key={i} className="se-trust-item">
              <span className="se-trust-icon">{item.icon}</span>
              {item.text}
            </div>
          ))}
        </div>
      </div>

      {/* PRODUCTS */}
      {site.products.length > 0 && (
        <section id="products" className="se-section">
          <div className="se-container">
            <div className="se-section-label">Our Range</div>
            <div className="se-section-title">Latest Products & Models</div>
            <div className="se-section-desc">All products are genuine, warranty-backed, and competitively priced.</div>
            <div className="se-products-grid">
              {site.products.map(p => (
                <div key={p.id} className="se-product-card">
                  <div className="se-product-img-wrap">
                    {p.imageUrl
                      ? <img src={p.imageUrl} alt={p.name} />
                      : <div className="se-product-img-placeholder">💻</div>}
                  </div>
                  <div className="se-product-body">
                    <div className="se-product-name">{p.name}</div>
                    {p.description && <div className="se-product-desc">{p.description}</div>}
                    <div className="se-product-footer">
                      {p.price
                        ? <div className="se-product-price">₹{Number(p.price).toLocaleString('en-IN')}</div>
                        : <div className="se-product-price" style={{ fontSize: 14, color: '#64748b', fontWeight: 600 }}>Call for Price</div>}
                      {waLink
                        ? <a href={`${waLink}&text=Hi%2C%20I%27m%20interested%20in%20${encodeURIComponent(p.name)}`} target="_blank" rel="noopener" className="se-enquire-btn">Enquire</a>
                        : <a href="#contact" className="se-enquire-btn">Enquire</a>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ABOUT */}
      <section className="se-section se-section-alt">
        <div className="se-container">
          <div className="se-about-grid">
            <div>
              <div className="se-section-label">Why Choose Us</div>
              <div className="se-section-title">Your Trusted Electronics Partner in {site.city}</div>
              {site.description && <p style={{ fontSize: 15, color: '#475569', lineHeight: 1.8, margin: '14px 0' }}>{site.description}</p>}
              {site.usp && <p style={{ fontSize: 15, color: '#334155', fontWeight: 600, lineHeight: 1.7 }}>{site.usp}</p>}
              <div className="se-about-highlights">
                {[
                  ['✅', 'Authorised Dealer'],
                  ['🔧', 'Expert Technicians'],
                  ['💯', 'All Genuine Parts'],
                  ['📍', `Serving ${site.city}`],
                ].map(([icon, text]) => (
                  <div key={text as string} className="se-highlight">
                    <div className="se-highlight-icon">{icon}</div>
                    <div className="se-highlight-text">{text}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="se-about-visual">
              <div className="se-about-visual-icon">💻</div>
              <div className="se-about-visual-name">{site.businessName}</div>
              <div className="se-about-visual-loc">📍 {site.city}, {site.state}</div>
              <div className="se-about-badges">
                <span className="se-badge">Authorised Dealer</span>
                <span className="se-badge">10+ Years</span>
                <span className="se-badge">500+ Customers</span>
              </div>
              {site.phone && (
                <a href={`tel:${site.phone}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 24, padding: '11px 24px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: '#f1f5f9', borderRadius: 10, fontSize: 14, fontWeight: 700, position: 'relative', zIndex: 1 }}>
                  📞 {site.phone}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="se-section">
        <div className="se-container">
          <div className="se-contact-grid">
            <div className="se-contact-info">
              <div className="se-section-label">Get In Touch</div>
              <h2>Send an Enquiry or Visit Us</h2>
              <p style={{ fontSize: 15, color: '#64748b', lineHeight: 1.7, marginBottom: 8 }}>
                Have a question about a product? Want to check stock or pricing? Reach out — we'll respond quickly.
              </p>
              <div className="se-contact-items">
                {site.phone && (
                  <a href={`tel:${site.phone}`} className="se-contact-item">
                    <div className="se-contact-icon">📞</div>
                    <div>
                      <div className="se-contact-label">Phone</div>
                      <div className="se-contact-val">{site.phone}</div>
                    </div>
                  </a>
                )}
                {waLink && (
                  <a href={waLink} target="_blank" rel="noopener" className="se-contact-item">
                    <div className="se-contact-icon">💬</div>
                    <div>
                      <div className="se-contact-label">WhatsApp</div>
                      <div className="se-contact-val">Chat with us now</div>
                    </div>
                  </a>
                )}
                {site.email && (
                  <a href={`mailto:${site.email}`} className="se-contact-item">
                    <div className="se-contact-icon">✉️</div>
                    <div>
                      <div className="se-contact-label">Email</div>
                      <div className="se-contact-val">{site.email}</div>
                    </div>
                  </a>
                )}
                {(site.address || site.city) && (
                  <div className="se-contact-item">
                    <div className="se-contact-icon">📍</div>
                    <div>
                      <div className="se-contact-label">Address</div>
                      <div className="se-contact-val">{site.address ? `${site.address}, ` : ''}{site.city}, {site.state}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="se-form-wrap">
              <div className="se-form-title">📩 Quick Enquiry Form</div>
              <LeadForm slug={slug} primaryColor={primary} phone={site.phone} />
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="se-footer">
        <div className="se-footer-inner">
          <div>
            <div className="se-footer-name">{site.businessName}</div>
            <div className="se-footer-loc">📍 {site.city}, {site.state}</div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {site.phone && <a href={`tel:${site.phone}`} className="se-btn se-btn-ghost" style={{ fontSize: 13 }}>📞 Call</a>}
            {waLink && (
              <a href={waLink} target="_blank" rel="noopener" className="se-btn se-btn-wa" style={{ fontSize: 13 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
                WhatsApp
              </a>
            )}
          </div>
        </div>
        <div className="se-footer-bottom">
          <div className="se-footer-copy">© {new Date().getFullYear()} {site.businessName}. All rights reserved.</div>
          <div className="se-footer-copy">Powered by <a href="https://sellmax.in" target="_blank" rel="noopener">SellMax</a></div>
        </div>
      </footer>

      {/* WhatsApp float */}
      {waLink && (
        <div className="se-wa-float">
          <a href={waLink} target="_blank" rel="noopener" className="se-wa-btn">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
            WhatsApp Us
          </a>
        </div>
      )}
    </div>
  );
}
