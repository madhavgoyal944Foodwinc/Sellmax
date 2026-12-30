import LeadForm from '../LeadForm';
import VisitTracker from '../VisitTracker';
import type { SiteData } from '../types';
import { resolveTheme } from '../applyAiTheme';
import { getT } from './translations';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

const DAYS_ORDER = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

function renderStars(rating: number) {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

export default function RestaurantTemplate({ site }: { site: SiteData }) {
  const t = resolveTheme(site);
  const tr = getT(site.language);
  const { primary, secondary } = t;
  const { waLink, slug } = site;
  const hasHours        = !!(site.businessHours && Object.keys(site.businessHours).length > 0);
  const hasTestimonials = site.testimonials && site.testimonials.length > 0;
  const heroVideo       = site.heroVideoUrl ?? null;
  const isGif           = !!heroVideo?.match(/\.gif(\?|$)/i);

  const css = `
    #gm-site * { box-sizing: border-box; }
    #gm-site { font-family: 'Georgia', 'Times New Roman', serif; color: #1a0a04; line-height: 1.6; background: #fffdf9; }
    #gm-site a { text-decoration: none; color: inherit; }
    #gm-site img { max-width: 100%; display: block; }
    .gm-sans { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }

    /* Nav */
    .gm-nav { position: sticky; top: 0; z-index: 100; background: rgba(26,10,4,0.97); backdrop-filter: blur(12px); padding: 0 20px; }
    .gm-nav-inner { max-width: 1100px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 70px; gap: 16px; }
    .gm-nav-brand { display: flex; align-items: center; gap: 12px; }
    .gm-nav-icon { width: 42px; height: 42px; border-radius: 50%; background: linear-gradient(135deg, ${primary}, ${secondary}); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 18px; flex-shrink: 0; }
    .gm-nav-name { font-size: 18px; font-weight: 700; color: #fff; letter-spacing: 0.3px; }
    .gm-nav-actions { display: flex; align-items: center; gap: 10px; }
    .gm-btn { display: inline-flex; align-items: center; gap: 7px; padding: 10px 20px; border-radius: 999px; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.2s; border: none; font-family: system-ui, sans-serif; }
    .gm-btn-wa { background: #25D366; color: #fff; }
    .gm-btn-wa:hover { opacity: 0.9; transform: translateY(-1px); }
    .gm-btn-gold { background: linear-gradient(135deg, ${secondary}, ${secondary}cc); color: #1a0a04; font-weight: 700; }
    .gm-btn-gold:hover { transform: translateY(-1px); box-shadow: 0 4px 16px ${secondary}66; }
    .gm-btn-ghost { background: transparent; color: #fff; border: 1.5px solid rgba(255,255,255,0.3); }
    .gm-btn-ghost:hover { background: rgba(255,255,255,0.1); }

    /* Hero */
    .gm-hero { background: linear-gradient(170deg, #1a0a04 0%, #2d1308 40%, #1a0a04 100%); padding: 100px 20px 110px; text-align: center; position: relative; overflow: hidden; }
    .gm-hero::before { content: ''; position: absolute; inset: 0; z-index: 1; background: radial-gradient(ellipse 80% 60% at 50% 40%, ${primary}20 0%, transparent 70%); pointer-events: none; }
    .gm-hero::after { content: ''; position: absolute; bottom: -1px; left: 0; right: 0; height: 80px; z-index: 3; background: linear-gradient(to bottom, transparent, #fffdf9); pointer-events: none; }
    .gm-hero-inner { max-width: 820px; margin: 0 auto; position: relative; z-index: 3; }
    .gm-hero-label { display: inline-flex; align-items: center; gap: 8px; background: ${primary}22; color: ${secondary}; border: 1px solid ${primary}44; padding: 6px 16px; border-radius: 999px; font-size: 13px; font-weight: 600; margin-bottom: 24px; font-family: system-ui, sans-serif; }
    .gm-hero-title { font-size: clamp(32px,6vw,64px); font-weight: 700; color: #fff; line-height: 1.1; margin-bottom: 20px; letter-spacing: -1px; }
    .gm-hero-title span { color: ${secondary}; }
    .gm-hero-tagline { font-size: clamp(15px,2.5vw,20px); color: rgba(255,255,255,0.72); margin-bottom: 44px; max-width: 540px; margin-left: auto; margin-right: auto; font-style: italic; }
    .gm-hero-actions { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
    .gm-hero-cta { display: inline-flex; align-items: center; gap: 10px; padding: 16px 32px; border-radius: 999px; font-weight: 700; font-size: 16px; cursor: pointer; transition: all 0.25s; border: none; font-family: system-ui, sans-serif; }
    .gm-hero-cta-primary { background: linear-gradient(135deg, ${secondary}, ${secondary}cc); color: #1a0a04; box-shadow: 0 6px 24px ${secondary}55; }
    .gm-hero-cta-primary:hover { transform: translateY(-2px); box-shadow: 0 10px 32px ${secondary}66; }
    .gm-hero-cta-wa { background: #25D366; color: #fff; box-shadow: 0 6px 24px rgba(37,211,102,0.4); }
    .gm-hero-cta-wa:hover { transform: translateY(-2px); }

    /* Info bar */
    .gm-info-bar { background: ${primary}; padding: 14px 20px; }
    .gm-info-bar-inner { max-width: 1100px; margin: 0 auto; display: flex; align-items: center; justify-content: center; gap: 32px; flex-wrap: wrap; font-family: system-ui, sans-serif; font-size: 14px; font-weight: 600; color: #fff; }
    .gm-info-item { display: flex; align-items: center; gap: 7px; }

    /* Section */
    .gm-section { padding: 80px 20px; }
    .gm-section-cream { background: #fdf8f0; }
    .gm-container { max-width: 1100px; margin: 0 auto; }
    .gm-section-header { text-align: center; margin-bottom: 56px; }
    .gm-section-ornament { font-size: 28px; margin-bottom: 12px; }
    .gm-section-label { font-size: 12px; font-weight: 700; color: ${primary}; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 10px; font-family: system-ui, sans-serif; }
    .gm-section-title { font-size: clamp(24px,4vw,40px); font-weight: 700; color: #1a0a04; line-height: 1.15; margin-bottom: 12px; }
    .gm-section-desc { font-size: 16px; color: #7c5240; max-width: 540px; margin: 0 auto; }

    /* Menu grid */
    .gm-menu-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 28px; }
    .gm-menu-card { background: #fff; border: 1.5px solid #f0e0d0; border-radius: 20px; overflow: hidden; transition: all 0.25s; box-shadow: 0 2px 12px rgba(26,10,4,0.06); }
    .gm-menu-card:hover { transform: translateY(-5px); box-shadow: 0 16px 40px rgba(26,10,4,0.12); border-color: ${primary}44; }
    .gm-menu-card-img { width: 100%; height: 200px; object-fit: cover; background: linear-gradient(135deg, ${primary}10, ${secondary}18); display: flex; align-items: center; justify-content: center; font-size: 56px; }
    .gm-menu-card-body { padding: 20px; }
    .gm-menu-card-name { font-size: 17px; font-weight: 700; color: #1a0a04; margin-bottom: 6px; }
    .gm-menu-card-desc { font-size: 13px; color: #7c5240; line-height: 1.6; margin-bottom: 14px; }
    .gm-menu-card-footer { display: flex; align-items: center; justify-content: space-between; }
    .gm-menu-card-price { font-size: 20px; font-weight: 800; color: ${primary}; font-family: system-ui, sans-serif; }
    .gm-menu-card-order { background: ${primary}; color: #fff; border: none; border-radius: 999px; padding: 7px 16px; font-size: 12px; font-weight: 700; cursor: pointer; font-family: system-ui, sans-serif; transition: all 0.2s; }
    .gm-menu-card-order:hover { opacity: 0.85; transform: scale(1.04); }

    /* About / Story */
    .gm-story-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 72px; align-items: center; }
    .gm-story-visual { background: linear-gradient(145deg, #2d1308, #1a0a04); border-radius: 28px; padding: 56px 36px; text-align: center; color: #fff; position: relative; overflow: hidden; }
    .gm-story-visual::before { content: ''; position: absolute; top: -40px; right: -40px; width: 200px; height: 200px; border-radius: 50%; background: ${primary}30; }
    .gm-story-visual-emoji { font-size: 80px; margin-bottom: 20px; position: relative; }
    .gm-story-visual-name { font-size: 24px; font-weight: 700; color: #fff; margin-bottom: 8px; }
    .gm-story-visual-loc { font-size: 15px; color: rgba(255,255,255,0.6); }
    .gm-story-visual-rating { margin-top: 24px; display: flex; align-items: center; justify-content: center; gap: 8px; }
    .gm-story-visual-stars { font-size: 20px; }
    .gm-story-visual-rating-text { font-size: 14px; color: rgba(255,255,255,0.7); font-family: system-ui, sans-serif; }
    .gm-story-text h2 { font-size: clamp(24px,3.5vw,36px); font-weight: 700; color: #1a0a04; margin-bottom: 20px; line-height: 1.15; }
    .gm-story-text p { font-size: 16px; color: #5c3d2e; line-height: 1.9; margin-bottom: 20px; }
    .gm-story-highlights { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 32px; }
    .gm-story-highlight { display: flex; align-items: center; gap: 10px; padding: 14px; background: #fdf8f0; border: 1.5px solid #f0e0d0; border-radius: 12px; font-size: 13px; font-weight: 600; color: #3d1a0a; font-family: system-ui, sans-serif; }
    .gm-story-highlight-icon { font-size: 20px; }

    /* Reservation / Contact */
    .gm-reservation { background: linear-gradient(135deg, #1a0a04 0%, #2d1308 100%); padding: 80px 20px; }
    .gm-reservation-grid { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1.2fr; gap: 64px; align-items: start; }
    .gm-reservation-info h2 { font-size: clamp(24px,3.5vw,36px); font-weight: 700; color: #fff; margin-bottom: 16px; }
    .gm-reservation-info p { font-size: 16px; color: rgba(255,255,255,0.65); margin-bottom: 32px; line-height: 1.8; }
    .gm-contact-items { display: flex; flex-direction: column; gap: 18px; }
    .gm-contact-item { display: flex; align-items: center; gap: 14px; }
    .gm-contact-item-icon { width: 44px; height: 44px; border-radius: 12px; background: ${primary}22; border: 1px solid ${primary}44; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
    .gm-contact-item-label { font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 1px; font-family: system-ui, sans-serif; }
    .gm-contact-item-value { font-size: 15px; font-weight: 600; color: #fff; font-family: system-ui, sans-serif; }
    .gm-reservation-form { background: #fff; border-radius: 24px; padding: 36px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
    .gm-reservation-form-title { font-size: 20px; font-weight: 700; color: #1a0a04; margin-bottom: 6px; }
    .gm-reservation-form-sub { font-size: 14px; color: #7c5240; margin-bottom: 24px; font-family: system-ui, sans-serif; }

    /* Footer */
    .gm-footer { background: #0d0501; color: rgba(255,255,255,0.5); padding: 40px 20px; }
    .gm-footer-inner { max-width: 1100px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; font-family: system-ui, sans-serif; }
    .gm-footer-brand { display: flex; align-items: center; gap: 12px; }
    .gm-footer-name { font-size: 16px; font-weight: 700; color: #fff; }
    .gm-footer-loc { font-size: 13px; color: rgba(255,255,255,0.4); }
    .gm-footer-copy { font-size: 12px; color: rgba(255,255,255,0.3); text-align: right; }
    .gm-footer-copy a { color: ${secondary}; }

    /* WA float */
    .gm-wa-float { position: fixed; bottom: 24px; right: 24px; z-index: 999; }
    .gm-wa-float-btn { display: flex; align-items: center; gap: 10px; background: #25D366; color: #fff; padding: 14px 22px; border-radius: 999px; font-weight: 700; font-size: 14px; box-shadow: 0 4px 20px rgba(37,211,102,0.4); transition: all 0.2s; border: none; cursor: pointer; font-family: system-ui, sans-serif; }
    .gm-wa-float-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(37,211,102,0.5); }

    /* Testimonials */
    .gm-testimonials-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 24px; }
    .gm-testimonial-card { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 24px; }
    .gm-stars { color: ${secondary}; font-size: 16px; margin-bottom: 12px; letter-spacing: 2px; }
    .gm-testimonial-text { font-size: 15px; color: rgba(255,255,255,0.75); line-height: 1.7; margin-bottom: 16px; font-style: italic; font-family: system-ui, sans-serif; }
    .gm-testimonial-author { font-size: 14px; font-weight: 700; color: #fff; font-family: system-ui, sans-serif; }
    .gm-testimonial-desig { font-size: 12px; color: rgba(255,255,255,0.4); margin-top: 2px; font-family: system-ui, sans-serif; }
    /* Business hours */
    .gm-hours-row { display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid rgba(255,255,255,0.08); font-size: 14px; font-family: system-ui, sans-serif; }
    .gm-hours-day { font-weight: 600; color: rgba(255,255,255,0.8); min-width: 90px; }
    .gm-hours-time { color: rgba(255,255,255,0.5); }
    .gm-hours-closed { color: #ef4444; font-weight: 600; }

    @media (max-width: 768px) {
      .gm-nav-actions .gm-btn-ghost { display: none; }
      .gm-info-bar-inner { gap: 16px; font-size: 12px; }
      .gm-story-grid { grid-template-columns: 1fr; gap: 32px; }
      .gm-story-visual { display: none; }
      .gm-reservation-grid { grid-template-columns: 1fr; gap: 36px; }
      .gm-story-highlights { grid-template-columns: 1fr; }
      .gm-footer-inner { flex-direction: column; align-items: flex-start; }
      .gm-footer-copy { text-align: left; }
    }
    @media (max-width: 480px) {
      .gm-section { padding: 56px 16px; }
      .gm-hero { padding: 72px 16px 90px; }
    }
  `;

  const metaPixelScript = site.metaPixelId ? `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${site.metaPixelId}');fbq('track','PageView');` : null;
  const gtmScript = site.googleTagId ? `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${site.googleTagId}');` : null;

  const waOrderLink = site.waLink
    ? site.waLink.replace('I+found+your+website+and+would+like+to+enquire', `I+would+like+to+order+from+${encodeURIComponent(site.businessName)}`)
    : null;

  return (
    <div id="gm-site">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {metaPixelScript && <script dangerouslySetInnerHTML={{ __html: metaPixelScript }} />}
      {site.googleTagId && <script async src={`https://www.googletagmanager.com/gtag/js?id=${site.googleTagId}`} />}
      {gtmScript && <script dangerouslySetInnerHTML={{ __html: gtmScript }} />}
      <VisitTracker slug={slug} />

      {/* NAV */}
      <nav className="gm-nav">
        <div className="gm-nav-inner">
          <div className="gm-nav-brand">
            {site.logoUrl ? (
              <img src={site.logoUrl} alt={site.businessName} style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover' }} />
            ) : (
              <div className="gm-nav-icon">{site.businessName.charAt(0).toUpperCase()}</div>
            )}
            <span className="gm-nav-name">{site.businessName}</span>
          </div>
          <div className="gm-nav-actions">
            <a href="#menu" className="gm-btn gm-btn-ghost gm-sans">{tr.ourProducts}</a>
            {waOrderLink && (
              <a href={waOrderLink} target="_blank" rel="noopener" className="gm-btn gm-btn-gold gm-sans">
                {tr.orderNow}
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="gm-hero" style={heroVideo ? { background: 'transparent' } : undefined}>
        {heroVideo && (isGif
          ? <div style={{ position: 'absolute', inset: 0, zIndex: 0, backgroundImage: `url(${heroVideo})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
          : <video autoPlay muted loop playsInline style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }}>
              <source src={heroVideo} />
            </video>
        )}
        {heroVideo && <div style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'linear-gradient(135deg,rgba(0,0,0,0.65) 0%,rgba(0,0,0,0.4) 100%)', pointerEvents: 'none' }} />}
        <div className="gm-hero-inner">
          <div className="gm-hero-label">🍽️ {site.city}, {site.state}</div>
          <h1 className="gm-hero-title">
            Welcome to<br /><span>{site.businessName}</span>
          </h1>
          {(site.tagline || site.description) && (
            <p className="gm-hero-tagline">
              {site.tagline ?? (site.description && site.description.length > 110 ? site.description.slice(0, 110) + '…' : site.description)}
            </p>
          )}
          <div className="gm-hero-actions">
            {waOrderLink && (
              <a href={waOrderLink} target="_blank" rel="noopener" className="gm-hero-cta gm-hero-cta-primary">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
                {tr.whatsappUs}
              </a>
            )}
            <a href="#reservation" className="gm-hero-cta gm-hero-cta-wa">
              🗓️ Make a Reservation
            </a>
          </div>
        </div>
      </section>

      {/* INFO BAR */}
      <div className="gm-info-bar">
        <div className="gm-info-bar-inner gm-sans">
          <span className="gm-info-item">🍴 Dine In</span>
          <span className="gm-info-item">🛵 Home Delivery</span>
          <span className="gm-info-item">📦 Takeaway</span>
          <span className="gm-info-item">⭐ 4.8 Rated</span>
          {site.phone && <span className="gm-info-item">📞 {site.phone}</span>}
        </div>
      </div>

      {/* MENU */}
      {site.products.length > 0 && (
        <section id="menu" className="gm-section gm-section-cream">
          <div className="gm-container">
            <div className="gm-section-header">
              <div className="gm-section-ornament">🍽️</div>
              <div className="gm-section-label gm-sans">Our Menu</div>
              <h2 className="gm-section-title">Fresh & Delicious</h2>
              <p className="gm-section-desc gm-sans">Made with love, served with warmth. Every dish tells a story.</p>
            </div>
            <div className="gm-menu-grid">
              {site.products.map(p => (
                <div key={p.id} className="gm-menu-card">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="gm-menu-card-img" style={{ height: 200, objectFit: 'cover' }} />
                  ) : (
                    <div className="gm-menu-card-img">🍲</div>
                  )}
                  <div className="gm-menu-card-body">
                    <div className="gm-menu-card-name">{p.name}</div>
                    {p.description && <div className="gm-menu-card-desc gm-sans">{p.description}</div>}
                    <div className="gm-menu-card-footer">
                      {p.price ? (
                        <div className="gm-menu-card-price">₹{Number(p.price).toLocaleString('en-IN')}{p.priceUnit && <span style={{ fontSize: '13px', fontWeight: 500, color: '#7c5240' }}> {p.priceUnit}</span>}</div>
                      ) : <div />}
                      {waOrderLink && (
                        <a href={`${waOrderLink}&text=${encodeURIComponent(`Hi! I'd like to order ${p.name} from ${site.businessName}`)}`} target="_blank" rel="noopener" className="gm-menu-card-order">
                          {tr.orderNow}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* STORY / ABOUT */}
      {(site.description || site.usp) && (
        <section className="gm-section">
          <div className="gm-container">
            <div className="gm-story-grid">
              <div className="gm-story-visual">
                <div className="gm-story-visual-emoji">🍴</div>
                <div className="gm-story-visual-name">{site.businessName}</div>
                <div className="gm-story-visual-loc">📍 {site.city}, {site.state}</div>
                <div className="gm-story-visual-rating">
                  <span className="gm-story-visual-stars">⭐⭐⭐⭐⭐</span>
                  <span className="gm-story-visual-rating-text">Loved by our community</span>
                </div>
              </div>
              <div className="gm-story-text">
                <div className="gm-section-label gm-sans">Our Story</div>
                <h2>A Passion for{' '}<em>Good Food</em></h2>
                {site.description && <p>{site.description}</p>}
                {site.usp && <p style={{ fontWeight: 600, color: '#3d1a0a' }}>{site.usp}</p>}
                <div className="gm-story-highlights">
                  {[['🌿','Fresh Ingredients'],['👨‍🍳','Expert Chefs'],['🏠','Home-like Warmth'],['🚀','Quick Service']].map(([icon, text]) => (
                    <div key={text} className="gm-story-highlight">
                      <span className="gm-story-highlight-icon">{icon}</span>
                      {text}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TESTIMONIALS */}
      {hasTestimonials && (
        <section className="gm-section gm-section-cream">
          <div className="gm-container">
            <div className="gm-section-header">
              <div className="gm-section-ornament">⭐</div>
              <div className="gm-section-label gm-sans">Customer Reviews</div>
              <h2 className="gm-section-title">What Our Guests Say</h2>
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
      )}

      {/* RESERVATION */}
      <section id="reservation" className="gm-reservation">
        <div className="gm-reservation-grid">
          <div className="gm-reservation-info">
            <div className="gm-section-label gm-sans" style={{ color: `${secondary}` }}>Reservations</div>
            <h2>{tr.bookNow}</h2>
            <p>Planning a family dinner or special occasion? Reserve your table in advance and we'll make it memorable.</p>
            <div className="gm-contact-items">
              {site.phone && (
                <a href={`tel:${site.phone}`} className="gm-contact-item" style={{ textDecoration: 'none' }}>
                  <div className="gm-contact-item-icon">📞</div>
                  <div><div className="gm-contact-item-label">Call to Reserve</div><div className="gm-contact-item-value">{site.phone}</div></div>
                </a>
              )}
              {waLink && (
                <a href={waLink} target="_blank" rel="noopener" className="gm-contact-item" style={{ textDecoration: 'none' }}>
                  <div className="gm-contact-item-icon">💬</div>
                  <div><div className="gm-contact-item-label">WhatsApp</div><div className="gm-contact-item-value">Chat to book</div></div>
                </a>
              )}
              {(site.city || site.address) && (
                <div className="gm-contact-item">
                  <div className="gm-contact-item-icon">📍</div>
                  <div>
                    <div className="gm-contact-item-label">Find Us</div>
                    <div className="gm-contact-item-value">{site.address ? `${site.address}, ` : ''}{site.city}, {site.state}</div>
                  </div>
                </div>
              )}
              {hasHours && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4, fontFamily: 'system-ui,sans-serif' }}>Opening Hours</div>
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
              )}
            </div>
          </div>
          <div className="gm-reservation-form">
            <div className="gm-reservation-form-title">🗓️ Reserve a Table</div>
            <div className="gm-reservation-form-sub">We'll confirm your booking within 30 minutes.</div>
            <LeadForm slug={slug} primaryColor={primary} phone={site.phone} />
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="gm-footer">
        <div className="gm-footer-inner">
          <div className="gm-footer-brand">
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, ${primary}, ${secondary})`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 16, flexShrink: 0 }}>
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

      {/* WA FLOAT */}
      {waOrderLink && (
        <div className="gm-wa-float">
          <a href={waOrderLink} target="_blank" rel="noopener" className="gm-wa-float-btn">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
            {tr.orderNow}
          </a>
        </div>
      )}
    </div>
  );
}
