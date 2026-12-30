import LeadForm from '../LeadForm';
import VisitTracker from '../VisitTracker';
import type { SiteData } from '../types';
import { resolveTheme } from '../applyAiTheme';
import { getT } from './translations';
import AddToCartButton from '../AddToCartButton';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

const categoryEmoji: Record<string, string> = {
  CLOTHING: '👗', RESTAURANT: '🍽️', SALON_SPA: '✂️', JEWELLERY: '💍',
  REAL_ESTATE: '🏠', COACHING: '📚', CLINIC: '🏥', FURNITURE: '🛋️',
  MANUFACTURER: '🏭', WHOLESALER: '📦', ELECTRONICS: '💻', PHARMACY: '💊',
  GYM_FITNESS: '💪', EVENTS: '🎉', OTHER: '🏢',
};

const DAYS_ORDER = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

function renderStars(rating: number) {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

export default function DefaultTemplate({ site }: { site: SiteData }) {
  const t = resolveTheme(site);
  const tr = getT(site.language);
  const { primary, secondary } = t;
  const { waLink, slug } = site;
  const emoji        = categoryEmoji[site.category] ?? '🏢';
  const hasHindi     = !!(site.hindiTagline || site.hindiDescription);
  const hasHours     = !!(site.businessHours && Object.keys(site.businessHours).length > 0);
  const hasTestimonials = site.testimonials && site.testimonials.length > 0;
  const heroVideo    = site.heroVideoUrl ?? null;
  const isGif        = !!heroVideo?.match(/\.gif(\?|$)/i);

  const css = `
    #gm-site * { box-sizing: border-box; }
    #gm-site { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; color: #1e293b; line-height: 1.6; }
    #gm-site a { text-decoration: none; color: inherit; }
    #gm-site img { max-width: 100%; display: block; }

    .gm-nav { position: sticky; top: 0; z-index: 100; background: #fff; box-shadow: 0 1px 12px rgba(0,0,0,0.08); padding: 0 20px; }
    .gm-nav-inner { max-width: 1100px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 68px; gap: 16px; }
    .gm-nav-brand { display: flex; align-items: center; gap: 10px; }
    .gm-nav-icon { width: 40px; height: 40px; border-radius: 10px; background: ${primary}; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 18px; flex-shrink: 0; }
    .gm-nav-name { font-size: 17px; font-weight: 700; color: #0f172a; }
    .gm-nav-actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
    .gm-btn { display: inline-flex; align-items: center; gap: 7px; padding: 10px 20px; border-radius: 10px; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.2s; border: none; }
    .gm-btn-wa { background: #25D366; color: #fff; }
    .gm-btn-wa:hover { opacity: 0.9; transform: translateY(-1px); }
    .gm-btn-outline { background: transparent; color: ${primary}; border: 1.5px solid ${primary}; }
    .gm-btn-outline:hover { background: ${primary}; color: #fff; }

    .gm-hero { background: linear-gradient(135deg, ${primary} 0%, ${primary}dd 50%, ${secondary}cc 100%); padding: 80px 20px 90px; text-align: center; position: relative; overflow: hidden; }
    .gm-hero::before { content: ''; position: absolute; inset: 0; z-index: 1; background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E"); pointer-events: none; }
    .gm-hero-inner { max-width: 800px; margin: 0 auto; position: relative; z-index: 3; }
    .gm-hero-badge { display: inline-block; background: rgba(255,255,255,0.2); color: #fff; padding: 5px 14px; border-radius: 999px; font-size: 13px; font-weight: 600; margin-bottom: 20px; border: 1px solid rgba(255,255,255,0.3); }
    .gm-hero-title { font-size: clamp(28px,5vw,52px); font-weight: 800; color: #fff; line-height: 1.15; margin-bottom: 16px; letter-spacing: -0.5px; }
    .gm-hero-tagline { font-size: clamp(15px,2.5vw,20px); color: rgba(255,255,255,0.88); margin-bottom: 36px; max-width: 580px; margin-left: auto; margin-right: auto; }
    .gm-hero-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
    .gm-hero-cta { display: inline-flex; align-items: center; gap: 8px; padding: 14px 28px; border-radius: 12px; font-weight: 700; font-size: 16px; cursor: pointer; transition: all 0.2s; border: none; }
    .gm-hero-cta-primary { background: #fff; color: ${primary}; box-shadow: 0 4px 20px rgba(0,0,0,0.15); }
    .gm-hero-cta-primary:hover { transform: translateY(-2px); box-shadow: 0 6px 24px rgba(0,0,0,0.2); }
    .gm-hero-cta-secondary { background: rgba(255,255,255,0.15); color: #fff; border: 1.5px solid rgba(255,255,255,0.4); }
    .gm-hero-cta-secondary:hover { background: rgba(255,255,255,0.25); }

    .gm-section { padding: 72px 20px; }
    .gm-section-alt { background: #f8fafc; }
    .gm-container { max-width: 1100px; margin: 0 auto; }
    .gm-section-header { text-align: center; margin-bottom: 48px; }
    .gm-section-label { font-size: 13px; font-weight: 700; color: ${primary}; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 10px; }
    .gm-section-title { font-size: clamp(22px,4vw,36px); font-weight: 800; color: #0f172a; line-height: 1.2; margin-bottom: 12px; }
    .gm-section-desc { font-size: 16px; color: #64748b; max-width: 560px; margin: 0 auto; }

    .gm-products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 24px; }
    .gm-product-card { background: #fff; border: 1.5px solid #e2e8f0; border-radius: 16px; overflow: hidden; transition: all 0.2s; }
    .gm-product-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.1); border-color: ${primary}44; }
    .gm-product-img { width: 100%; height: 200px; object-fit: cover; background: linear-gradient(135deg, ${primary}15, ${secondary}20); display: flex; align-items: center; justify-content: center; font-size: 48px; }
    .gm-product-body { padding: 20px; }
    .gm-product-name { font-size: 16px; font-weight: 700; color: #0f172a; margin-bottom: 6px; }
    .gm-product-desc { font-size: 14px; color: #64748b; line-height: 1.5; margin-bottom: 12px; }
    .gm-product-price { font-size: 18px; font-weight: 800; color: ${primary}; }

    .gm-about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center; }
    .gm-about-text h2 { font-size: clamp(22px,3.5vw,32px); font-weight: 800; color: #0f172a; margin-bottom: 16px; line-height: 1.2; }
    .gm-about-text p { font-size: 16px; color: #475569; line-height: 1.8; margin-bottom: 16px; }
    .gm-about-highlights { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 28px; }
    .gm-highlight { display: flex; align-items: flex-start; gap: 12px; padding: 16px; background: #fff; border-radius: 12px; border: 1.5px solid #e2e8f0; }
    .gm-highlight-icon { width: 36px; height: 36px; border-radius: 8px; background: ${primary}15; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
    .gm-highlight-text { font-size: 13px; font-weight: 600; color: #334155; }
    .gm-about-visual { background: linear-gradient(135deg, ${primary}15, ${secondary}20); border-radius: 24px; padding: 48px 32px; text-align: center; }
    .gm-about-visual-icon { font-size: 72px; margin-bottom: 20px; }
    .gm-about-visual-name { font-size: 22px; font-weight: 800; color: #0f172a; margin-bottom: 6px; }
    .gm-about-visual-loc { font-size: 15px; color: #64748b; }

    .gm-contact-grid { display: grid; grid-template-columns: 1fr 1.3fr; gap: 60px; align-items: start; }
    .gm-contact-info h2 { font-size: clamp(22px,3.5vw,32px); font-weight: 800; color: #0f172a; margin-bottom: 16px; }
    .gm-contact-info p { font-size: 16px; color: #64748b; margin-bottom: 28px; line-height: 1.7; }
    .gm-contact-items { display: flex; flex-direction: column; gap: 16px; }
    .gm-contact-item { display: flex; align-items: center; gap: 12px; }
    .gm-contact-item-icon { width: 40px; height: 40px; border-radius: 10px; background: ${primary}15; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
    .gm-contact-item-label { font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }
    .gm-contact-item-value { font-size: 15px; font-weight: 600; color: #0f172a; }
    .gm-contact-form-wrap { background: #fff; border: 1.5px solid #e2e8f0; border-radius: 20px; padding: 32px; box-shadow: 0 4px 24px rgba(0,0,0,0.06); }
    .gm-contact-form-title { font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 20px; }

    .gm-footer { background: #0f172a; color: #94a3b8; padding: 40px 20px; }
    .gm-footer-inner { max-width: 1100px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
    .gm-footer-brand { display: flex; align-items: center; gap: 10px; }
    .gm-footer-name { font-size: 16px; font-weight: 700; color: #fff; }
    .gm-footer-loc { font-size: 13px; color: #64748b; }
    .gm-footer-copy { font-size: 12px; color: #475569; text-align: right; }
    .gm-footer-copy a { color: #0EA5E9; }

    .gm-wa-float { position: fixed; bottom: 24px; right: 24px; z-index: 999; }
    .gm-wa-float-btn { display: flex; align-items: center; gap: 10px; background: #25D366; color: #fff; padding: 14px 20px; border-radius: 999px; font-weight: 700; font-size: 14px; box-shadow: 0 4px 20px rgba(37,211,102,0.4); transition: all 0.2s; border: none; cursor: pointer; }
    .gm-wa-float-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(37,211,102,0.5); }

    .gm-divider { height: 1px; background: linear-gradient(90deg, transparent, #e2e8f0, transparent); }

    /* Testimonials */
    .gm-testimonials-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 24px; }
    .gm-testimonial-card { background: #fff; border: 1.5px solid #e2e8f0; border-radius: 16px; padding: 24px; }
    .gm-stars { color: #f59e0b; font-size: 16px; margin-bottom: 12px; letter-spacing: 2px; }
    .gm-testimonial-text { font-size: 15px; color: #475569; line-height: 1.7; margin-bottom: 16px; font-style: italic; }
    .gm-testimonial-author { font-size: 14px; font-weight: 700; color: #0f172a; }
    .gm-testimonial-desig { font-size: 12px; color: #94a3b8; margin-top: 2px; }

    /* Business Hours */
    .gm-hours-table { width: 100%; margin-top: 16px; }
    .gm-hours-row { display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
    .gm-hours-day { font-weight: 600; color: #334155; min-width: 90px; }
    .gm-hours-time { color: #64748b; }
    .gm-hours-closed { color: #ef4444; font-weight: 600; }

    /* Language toggle */
    .gm-lang-toggle { display: flex; gap: 4px; background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3); border-radius: 8px; overflow: hidden; }
    .gm-lang-btn { padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s; border: none; background: transparent; color: rgba(255,255,255,0.7); }
    .gm-lang-btn.active { background: rgba(255,255,255,0.2); color: #fff; }
    .gm-hi-only { display: none; }
    .gm-site-hi .gm-hi-only { display: block; }
    .gm-site-hi .gm-en-only { display: none; }

    @media (max-width: 768px) {
      .gm-nav-actions .gm-btn-outline { display: none; }
      .gm-about-grid { grid-template-columns: 1fr; gap: 32px; }
      .gm-about-visual { display: none; }
      .gm-contact-grid { grid-template-columns: 1fr; gap: 32px; }
      .gm-about-highlights { grid-template-columns: 1fr; }
      .gm-footer-inner { flex-direction: column; align-items: flex-start; }
      .gm-footer-copy { text-align: left; }
    }
    @media (max-width: 480px) {
      .gm-section { padding: 48px 16px; }
      .gm-hero { padding: 60px 16px 70px; }
    }
  `;

  const metaPixelScript = site.metaPixelId ? `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${site.metaPixelId}');fbq('track','PageView');` : null;
  const gtmScript = site.googleTagId ? `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${site.googleTagId}');` : null;

  return (
    <div id="gm-site" className="gm-site-en">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {hasHindi && (
        <script dangerouslySetInnerHTML={{ __html: `
          function gmSetLang(l){
            var el=document.getElementById('gm-site');
            el.className=l==='hi'?'gm-site-hi':'gm-site-en';
            document.querySelectorAll('.gm-lang-btn').forEach(function(b){
              b.classList.toggle('active', b.dataset.lang===l);
            });
          }
        ` }} />
      )}
      {metaPixelScript && <script dangerouslySetInnerHTML={{ __html: metaPixelScript }} />}
      {site.googleTagId && <script async src={`https://www.googletagmanager.com/gtag/js?id=${site.googleTagId}`} />}
      {gtmScript && <script dangerouslySetInnerHTML={{ __html: gtmScript }} />}
      <VisitTracker slug={slug} />

      {/* NAV */}
      <nav className="gm-nav">
        <div className="gm-nav-inner">
          <div className="gm-nav-brand">
            {site.logoUrl ? (
              <img src={site.logoUrl} alt={site.businessName} style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover' }} />
            ) : (
              <div className="gm-nav-icon">{site.businessName.charAt(0).toUpperCase()}</div>
            )}
            <span className="gm-nav-name">{site.businessName}</span>
          </div>
          <div className="gm-nav-actions">
            {site.phone && (
              <a href={`tel:${site.phone}`} className="gm-btn gm-btn-outline">📞 Call Us</a>
            )}
            {waLink && (
              <a href={waLink} target="_blank" rel="noopener" className="gm-btn gm-btn-wa">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="gm-hero" style={heroVideo ? { background: 'transparent' } : undefined}>
        {/* Video / GIF background */}
        {heroVideo && (isGif
          ? <div style={{ position: 'absolute', inset: 0, zIndex: 0, backgroundImage: `url(${heroVideo})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
          : <video autoPlay muted loop playsInline style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }}>
              <source src={heroVideo} />
            </video>
        )}
        {/* Dark overlay so text stays readable over any video */}
        {heroVideo && <div style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'linear-gradient(135deg,rgba(0,0,0,0.58) 0%,rgba(0,0,0,0.32) 100%)', pointerEvents: 'none' }} />}
        <div className="gm-hero-inner">
          {hasHindi && (
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <div className="gm-lang-toggle">
                <button className="gm-lang-btn active" data-lang="en"
                  {...{ onclick: "gmSetLang('en')" }}>EN</button>
                <button className="gm-lang-btn" data-lang="hi"
                  {...{ onclick: "gmSetLang('hi')" }}>हि</button>
              </div>
            </div>
          )}
          <div className="gm-hero-badge">{emoji} {site.city}, {site.state}</div>
          <h1 className="gm-hero-title">{site.businessName}</h1>
          {(site.tagline || site.description) && (
            <p className="gm-hero-tagline gm-en-only">
              {site.tagline ?? (site.description && site.description.length > 120 ? site.description.slice(0, 120) + '…' : site.description)}
            </p>
          )}
          {hasHindi && (
            <p className="gm-hero-tagline gm-hi-only">
              {site.hindiTagline ?? site.tagline ?? ''}
            </p>
          )}
          {hasHindi && (site.hindiDescription || site.description) && (
            <p className="gm-hero-tagline gm-hi-only" style={{ fontSize: '14px', opacity: 0.85 }}>
              {site.hindiDescription ?? ''}
            </p>
          )}
          <div className="gm-hero-actions">
            <a href="#contact" className="gm-hero-cta gm-hero-cta-primary">{tr.getQuote} →</a>
            {waLink && (
              <a href={waLink} target="_blank" rel="noopener" className="gm-hero-cta gm-hero-cta-secondary">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
                {tr.whatsappUs}
              </a>
            )}
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      {site.products.length > 0 && (
        <>
          <div className="gm-divider" />
          <section className="gm-section">
            <div className="gm-container">
              <div className="gm-section-header">
                <div className="gm-section-label">What We Offer</div>
                <h2 className="gm-section-title">Our Products & Services</h2>
                <p className="gm-section-desc">Explore our range of offerings crafted for quality and value.</p>
              </div>
              <div className="gm-products-grid">
                {site.products.map(p => (
                  <div key={p.id} className="gm-product-card">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} className="gm-product-img" style={{ height: 200, objectFit: 'cover' }} />
                    ) : (
                      <div className="gm-product-img">{emoji}</div>
                    )}
                    <div className="gm-product-body">
                      <div className="gm-product-name">{p.name}</div>
                      {p.description && <div className="gm-product-desc">{p.description}</div>}
                      {p.price && (
                        <div className="gm-product-price">
                          ₹{Number(p.price).toLocaleString('en-IN')}
                          {p.priceUnit && <span style={{ fontSize: '13px', fontWeight: 500, color: '#64748b' }}> {p.priceUnit}</span>}
                        </div>
                      )}
                      {p.price ? (
                        <AddToCartButton
                          productId={p.id}
                          name={p.name}
                          price={Number(p.price) * 100}
                          imageUrl={p.imageUrl}
                          label="🛒 Add to Cart"
                          style={{ marginTop: '12px', width: '100%', padding: '10px', background: primary, color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '13px', cursor: 'pointer' }}
                        />
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* ABOUT */}
      {(site.description || site.usp) && (
        <>
          <div className="gm-divider" />
          <section className="gm-section gm-section-alt">
            <div className="gm-container">
              <div className="gm-about-grid">
                <div className="gm-about-text">
                  <div className="gm-section-label">About Us</div>
                  <h2>Why Choose {site.businessName}?</h2>
                  {site.description && <p>{site.description}</p>}
                  {site.usp && <p style={{ fontWeight: 600, color: '#334155' }}>{site.usp}</p>}
                  {site.targetAudience && (
                    <p style={{ fontSize: '14px', color: '#64748b', marginTop: 8 }}>We serve: {site.targetAudience}</p>
                  )}
                  <div className="gm-about-highlights">
                    {[['✅','Trusted by local customers'],['⚡','Fast response & service'],['💯','Quality guaranteed'],['📍',`Locally serving ${site.city}`]].map(([icon, text]) => (
                      <div key={text} className="gm-highlight">
                        <div className="gm-highlight-icon">{icon}</div>
                        <div className="gm-highlight-text">{text}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="gm-about-visual">
                    <div className="gm-about-visual-icon">{emoji}</div>
                    <div className="gm-about-visual-name">{site.businessName}</div>
                    <div className="gm-about-visual-loc">📍 {site.city}, {site.state}</div>
                    {site.phone && (
                      <a href={`tel:${site.phone}`} style={{ display: 'inline-block', marginTop: '20px', padding: '10px 24px', background: primary, color: '#fff', borderRadius: '10px', fontWeight: '700', fontSize: '15px' }}>
                        📞 {site.phone}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* TESTIMONIALS */}
      {hasTestimonials && (
        <>
          <div className="gm-divider" />
          <section className="gm-section gm-section-alt">
            <div className="gm-container">
              <div className="gm-section-header">
                <div className="gm-section-label">Customer Reviews</div>
                <h2 className="gm-section-title">What Our Customers Say</h2>
              </div>
              <div className="gm-testimonials-grid">
                {site.testimonials.map((t, i) => (
                  <div key={i} className="gm-testimonial-card">
                    <div className="gm-stars">{renderStars(t.rating)}</div>
                    <p className="gm-testimonial-text">"{t.text}"</p>
                    <div className="gm-testimonial-author">— {t.name}</div>
                    {t.designation && <div className="gm-testimonial-desig">{t.designation}</div>}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* CONTACT */}
      <div className="gm-divider" />
      <section id="contact" className="gm-section">
        <div className="gm-container">
          <div className="gm-contact-grid">
            <div className="gm-contact-info">
              <div className="gm-section-label">Get In Touch</div>
              <h2>Send Us an Enquiry</h2>
              <p>Have a question or want to place an order? Fill the form and we'll get back to you within hours.</p>
              <div className="gm-contact-items">
                {site.phone && (
                  <a href={`tel:${site.phone}`} className="gm-contact-item" style={{ textDecoration: 'none' }}>
                    <div className="gm-contact-item-icon">📞</div>
                    <div><div className="gm-contact-item-label">Phone</div><div className="gm-contact-item-value">{site.phone}</div></div>
                  </a>
                )}
                {waLink && (
                  <a href={waLink} target="_blank" rel="noopener" className="gm-contact-item" style={{ textDecoration: 'none' }}>
                    <div className="gm-contact-item-icon">💬</div>
                    <div><div className="gm-contact-item-label">WhatsApp</div><div className="gm-contact-item-value">Chat with us now</div></div>
                  </a>
                )}
                {site.email && (
                  <a href={`mailto:${site.email}`} className="gm-contact-item" style={{ textDecoration: 'none' }}>
                    <div className="gm-contact-item-icon">✉️</div>
                    <div><div className="gm-contact-item-label">Email</div><div className="gm-contact-item-value">{site.email}</div></div>
                  </a>
                )}
                {(site.city || site.address) && (
                  <div className="gm-contact-item">
                    <div className="gm-contact-item-icon">📍</div>
                    <div>
                      <div className="gm-contact-item-label">Location</div>
                      <div className="gm-contact-item-value">{site.address ? `${site.address}, ` : ''}{site.city}, {site.state}</div>
                    </div>
                  </div>
                )}
                {hasHours && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Business Hours</div>
                    <div className="gm-hours-table">
                      {DAYS_ORDER.filter(d => site.businessHours![d]).map(day => {
                        const h = site.businessHours![day];
                        return (
                          <div key={day} className="gm-hours-row">
                            <span className="gm-hours-day">{day.slice(0, 3)}</span>
                            {h.closed
                              ? <span className="gm-hours-closed">Closed</span>
                              : <span className="gm-hours-time">{h.open} – {h.close}</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="gm-contact-form-wrap">
              <div className="gm-contact-form-title">📩 Quick Enquiry Form</div>
              <LeadForm slug={slug} primaryColor={primary} phone={site.phone} />
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="gm-footer">
        <div className="gm-footer-inner">
          <div className="gm-footer-brand">
            <div style={{ width: 36, height: 36, borderRadius: 8, background: primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 16, flexShrink: 0 }}>
              {site.businessName.charAt(0)}
            </div>
            <div>
              <div className="gm-footer-name">{site.businessName}</div>
              <div className="gm-footer-loc">📍 {site.city}, {site.state}</div>
            </div>
          </div>
          <div className="gm-footer-copy">
            © {new Date().getFullYear()} {site.businessName}. All rights reserved.<br />
            <span style={{ fontSize: '11px' }}>Website powered by <a href="https://growthmark.in" target="_blank" rel="noopener">GrowthMark</a></span>
          </div>
        </div>
      </footer>

      {/* WHATSAPP FLOAT */}
      {waLink && (
        <div className="gm-wa-float">
          <a href={waLink} target="_blank" rel="noopener" className="gm-wa-float-btn">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
            {tr.whatsappUs}
          </a>
        </div>
      )}
    </div>
  );
}
