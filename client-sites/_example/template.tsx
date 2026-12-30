/**
 * EXAMPLE CUSTOM TEMPLATE — Copy this file to create a new client site.
 *
 * Usage:
 *   1. cp -r client-sites/_example client-sites/their-subdomain
 *   2. Edit this file for the client's design
 *   3. Register in client-sites/registry.ts
 *
 * This template receives the full `SiteData` object (all DB fields).
 * You have complete design freedom — override any section, add new sections,
 * use custom fonts, colors, layouts, etc.
 */

import LeadForm from '@/app/sites/[slug]/LeadForm';
import VisitTracker from '@/app/sites/[slug]/VisitTracker';
import type { SiteData } from '@/app/sites/[slug]/types';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

export default function ExampleCustomTemplate({ site }: { site: SiteData }) {
  const { primary, secondary, waLink, slug } = site;

  const css = `
    /* ── Reset & Base ── */
    #custom-site * { box-sizing: border-box; }
    #custom-site { font-family: system-ui, -apple-system, sans-serif; color: #1e293b; line-height: 1.6; }
    #custom-site a { text-decoration: none; color: inherit; }
    #custom-site img { max-width: 100%; display: block; }

    /* ── Navbar ── */
    .cs-nav { position: sticky; top: 0; z-index: 100; background: rgba(255,255,255,0.95); backdrop-filter: blur(16px); box-shadow: 0 1px 12px rgba(0,0,0,0.08); padding: 0 20px; }
    .cs-nav-inner { max-width: 1100px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 68px; }
    .cs-brand { display: flex; align-items: center; gap: 12px; }
    .cs-brand-icon { width: 42px; height: 42px; border-radius: 12px; background: ${primary}; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 18px; }
    .cs-brand-name { font-size: 18px; font-weight: 800; color: #0f172a; }
    .cs-btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 22px; border-radius: 100px; font-weight: 700; font-size: 14px; transition: all 0.2s; border: none; cursor: pointer; }
    .cs-btn-primary { background: ${primary}; color: #fff; box-shadow: 0 4px 16px ${primary}55; }
    .cs-btn-primary:hover { opacity: 0.9; transform: translateY(-1px); }
    .cs-btn-wa { background: #25D366; color: #fff; }
    .cs-btn-wa:hover { opacity: 0.9; transform: translateY(-1px); }

    /* ── Hero ── */
    .cs-hero { background: linear-gradient(135deg, ${primary} 0%, ${primary}cc 60%, ${secondary}99 100%); padding: 90px 20px 100px; text-align: center; position: relative; overflow: hidden; }
    .cs-hero::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse 80% 60% at 50% 110%, rgba(255,255,255,0.12) 0%, transparent 60%); }
    .cs-hero-inner { max-width: 800px; margin: 0 auto; position: relative; z-index: 1; }
    .cs-hero h1 { font-size: clamp(2rem,5vw,3.5rem); font-weight: 900; color: #fff; line-height: 1.1; margin-bottom: 1.2rem; }
    .cs-hero p { font-size: clamp(1rem,2.5vw,1.25rem); color: rgba(255,255,255,0.88); margin-bottom: 2.5rem; max-width: 580px; margin-left: auto; margin-right: auto; }
    .cs-hero-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
    .cs-hero-cta { padding: 14px 30px; border-radius: 100px; font-weight: 700; font-size: 15px; cursor: pointer; transition: all 0.25s; display: inline-flex; align-items: center; gap: 8px; border: none; }
    .cs-cta-white { background: #fff; color: ${primary}; box-shadow: 0 6px 24px rgba(0,0,0,0.15); }
    .cs-cta-white:hover { transform: translateY(-2px); box-shadow: 0 10px 32px rgba(0,0,0,0.2); }
    .cs-cta-outline { background: rgba(255,255,255,0.15); color: #fff; border: 1.5px solid rgba(255,255,255,0.4); backdrop-filter: blur(8px); }
    .cs-cta-outline:hover { background: rgba(255,255,255,0.25); }

    /* ── Sections ── */
    .cs-section { padding: 80px 20px; }
    .cs-section-alt { background: #f8fafc; }
    .cs-container { max-width: 1100px; margin: 0 auto; }
    .cs-section-label { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: ${primary}; margin-bottom: 10px; }
    .cs-section-title { font-size: clamp(1.5rem,3.5vw,2.5rem); font-weight: 800; color: #0f172a; margin-bottom: 12px; }
    .cs-section-desc { font-size: 15px; color: #64748b; max-width: 540px; }

    /* ── Products grid ── */
    .cs-products-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(260px,1fr)); gap: 24px; margin-top: 40px; }
    .cs-product-card { background: #fff; border: 1.5px solid #e2e8f0; border-radius: 20px; overflow: hidden; transition: all 0.3s; }
    .cs-product-card:hover { transform: translateY(-6px); box-shadow: 0 20px 40px rgba(0,0,0,0.08); border-color: ${primary}44; }
    .cs-product-img { width: 100%; height: 200px; object-fit: cover; background: linear-gradient(135deg,${primary}18,${secondary}22); display: flex; align-items: center; justify-content: center; font-size: 48px; }
    .cs-product-body { padding: 20px; }
    .cs-product-name { font-size: 16px; font-weight: 700; color: #0f172a; margin-bottom: 6px; }
    .cs-product-desc { font-size: 13px; color: #64748b; margin-bottom: 10px; line-height: 1.5; }
    .cs-product-price { font-size: 18px; font-weight: 800; color: ${primary}; }

    /* ── Contact ── */
    .cs-contact-grid { display: grid; grid-template-columns: 1fr 1.3fr; gap: 60px; align-items: start; }
    .cs-form-wrap { background: #fff; border: 1.5px solid #e2e8f0; border-radius: 20px; padding: 32px; box-shadow: 0 8px 32px rgba(0,0,0,0.06); }

    /* ── Footer ── */
    .cs-footer { background: #0f172a; color: #94a3b8; padding: 40px 20px; }
    .cs-footer-inner { max-width: 1100px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
    .cs-footer-name { font-size: 16px; font-weight: 700; color: #fff; }
    .cs-footer-copy { font-size: 12px; color: #475569; }
    .cs-footer-copy a { color: ${primary}; }

    /* ── WhatsApp float ── */
    .cs-wa-float { position: fixed; bottom: 24px; right: 24px; z-index: 999; }
    .cs-wa-btn { display: flex; align-items: center; gap: 10px; background: #25D366; color: #fff; padding: 14px 20px; border-radius: 999px; font-weight: 700; font-size: 14px; box-shadow: 0 4px 20px rgba(37,211,102,0.4); transition: all 0.2s; border: none; cursor: pointer; }
    .cs-wa-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(37,211,102,0.5); }

    @media (max-width: 768px) {
      .cs-contact-grid { grid-template-columns: 1fr; }
      .cs-footer-inner { flex-direction: column; align-items: flex-start; }
    }
  `;

  return (
    <div id="custom-site">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <VisitTracker slug={slug} />

      {/* NAV */}
      <nav className="cs-nav">
        <div className="cs-nav-inner">
          <div className="cs-brand">
            {site.logoUrl
              ? <img src={site.logoUrl} alt={site.businessName} style={{ width: 42, height: 42, borderRadius: 12, objectFit: 'cover' }} />
              : <div className="cs-brand-icon">{site.businessName.charAt(0)}</div>}
            <span className="cs-brand-name">{site.businessName}</span>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {site.phone && <a href={`tel:${site.phone}`} className="cs-btn cs-btn-primary">📞 Call</a>}
            {waLink && (
              <a href={waLink} target="_blank" rel="noopener" className="cs-btn cs-btn-wa">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="cs-hero">
        <div className="cs-hero-inner">
          <h1>{site.businessName}</h1>
          {(site.tagline || site.description) && (
            <p>{site.tagline ?? site.description?.slice(0, 140)}</p>
          )}
          <div className="cs-hero-actions">
            <a href="#contact" className="cs-hero-cta cs-cta-white">Get Free Quote →</a>
            {waLink && (
              <a href={waLink} target="_blank" rel="noopener" className="cs-hero-cta cs-cta-outline">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
                Chat Now
              </a>
            )}
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      {site.products.length > 0 && (
        <section className="cs-section">
          <div className="cs-container">
            <div className="cs-section-label">Our Offerings</div>
            <div className="cs-section-title">Products & Services</div>
            <div className="cs-products-grid">
              {site.products.map(p => (
                <div key={p.id} className="cs-product-card">
                  {p.imageUrl
                    ? <img src={p.imageUrl} alt={p.name} className="cs-product-img" />
                    : <div className="cs-product-img">🛍️</div>}
                  <div className="cs-product-body">
                    <div className="cs-product-name">{p.name}</div>
                    {p.description && <div className="cs-product-desc">{p.description}</div>}
                    {p.price && (
                      <div className="cs-product-price">
                        ₹{Number(p.price).toLocaleString('en-IN')}
                        {p.priceUnit && <span style={{ fontSize: 13, fontWeight: 400, color: '#94a3b8' }}> {p.priceUnit}</span>}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CONTACT */}
      <section id="contact" className="cs-section cs-section-alt">
        <div className="cs-container">
          <div className="cs-contact-grid">
            <div>
              <div className="cs-section-label">Get In Touch</div>
              <div className="cs-section-title">Send an Enquiry</div>
              <div className="cs-section-desc" style={{ marginTop: 12, marginBottom: 28 }}>
                We're based in {site.city}, {site.state}. Reach out and we'll respond within hours.
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {site.phone && (
                  <a href={`tel:${site.phone}`} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ width: 40, height: 40, borderRadius: 10, background: `${primary}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>📞</span>
                    <span style={{ fontSize: 15, fontWeight: 600, color: '#0f172a' }}>{site.phone}</span>
                  </a>
                )}
                {waLink && (
                  <a href={waLink} target="_blank" rel="noopener" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(37,211,102,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>💬</span>
                    <span style={{ fontSize: 15, fontWeight: 600, color: '#0f172a' }}>WhatsApp Us</span>
                  </a>
                )}
                {site.address && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <span style={{ width: 40, height: 40, borderRadius: 10, background: `${primary}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>📍</span>
                    <span style={{ fontSize: 15, color: '#475569' }}>{site.address}, {site.city}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="cs-form-wrap">
              <div style={{ fontSize: 17, fontWeight: 700, color: '#0f172a', marginBottom: 20 }}>📩 Quick Enquiry</div>
              <LeadForm slug={slug} primaryColor={primary} phone={site.phone} />
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="cs-footer">
        <div className="cs-footer-inner">
          <div>
            <div className="cs-footer-name">{site.businessName}</div>
            <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>📍 {site.city}, {site.state}</div>
          </div>
          <div className="cs-footer-copy">
            © {new Date().getFullYear()} {site.businessName}. All rights reserved.<br />
            <span style={{ fontSize: 11 }}>Powered by <a href="https://sellmax.in" target="_blank" rel="noopener">SellMax</a></span>
          </div>
        </div>
      </footer>

      {/* WhatsApp float */}
      {waLink && (
        <div className="cs-wa-float">
          <a href={waLink} target="_blank" rel="noopener" className="cs-wa-btn">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
            WhatsApp Us
          </a>
        </div>
      )}
    </div>
  );
}
