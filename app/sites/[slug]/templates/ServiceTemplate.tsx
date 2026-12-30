import LeadForm from '../LeadForm';
import VisitTracker from '../VisitTracker';
import type { SiteData } from '../types';
import { resolveTheme } from '../applyAiTheme';
import { getT } from './translations';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

const ctaByCategory: Record<string, { cta: string; formTitle: string; verb: string }> = {
  SALON_SPA:   { cta: 'Book Appointment', formTitle: '✂️ Book Your Appointment', verb: 'appointment' },
  CLINIC:      { cta: 'Book Consultation', formTitle: '🏥 Book a Consultation', verb: 'consultation' },
  GYM_FITNESS: { cta: 'Start Free Trial', formTitle: '💪 Get Started Today', verb: 'trial' },
  COACHING:    { cta: 'Book Free Demo', formTitle: '📚 Book Free Demo Class', verb: 'demo' },
  REAL_ESTATE: { cta: 'Get Free Consultation', formTitle: '🏠 Schedule a Site Visit', verb: 'consultation' },
  PHARMACY:    { cta: 'Contact Us', formTitle: '💊 Send Your Enquiry', verb: 'enquiry' },
};

const categoryEmoji: Record<string, string> = {
  SALON_SPA: '✂️', CLINIC: '🏥', GYM_FITNESS: '💪',
  COACHING: '📚', REAL_ESTATE: '🏠', PHARMACY: '💊',
};

const DAYS_ORDER = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

function renderStars(rating: number) {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

export default function ServiceTemplate({ site }: { site: SiteData }) {
  const t = resolveTheme(site);
  const tr = getT(site.language);
  const { primary, secondary } = t;
  const { waLink, slug } = site;
  const meta = ctaByCategory[site.category] ?? { cta: 'Book Appointment', formTitle: '📋 Send Enquiry', verb: 'appointment' };
  const emoji        = categoryEmoji[site.category] ?? '🏢';
  const hasHours     = !!(site.businessHours && Object.keys(site.businessHours).length > 0);
  const hasTestimonials = site.testimonials && site.testimonials.length > 0;
  const heroVideo    = site.heroVideoUrl ?? null;
  const isGif        = !!heroVideo?.match(/\.gif(\?|$)/i);

  const css = `
    #gm-site * { box-sizing: border-box; }
    #gm-site { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; color: #0f172a; line-height: 1.6; background: #fff; }
    #gm-site a { text-decoration: none; color: inherit; }
    #gm-site img { max-width: 100%; display: block; }

    /* Nav */
    .gm-nav { position: sticky; top: 0; z-index: 100; background: rgba(255,255,255,0.95); backdrop-filter: blur(16px); border-bottom: 1px solid #f1f5f9; padding: 0 20px; }
    .gm-nav-inner { max-width: 1100px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 68px; gap: 16px; }
    .gm-nav-brand { display: flex; align-items: center; gap: 10px; }
    .gm-nav-icon { width: 40px; height: 40px; border-radius: 10px; background: linear-gradient(135deg, ${primary}, ${secondary}); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 18px; flex-shrink: 0; }
    .gm-nav-name { font-size: 17px; font-weight: 700; color: #0f172a; }
    .gm-nav-actions { display: flex; align-items: center; gap: 10px; }
    .gm-btn { display: inline-flex; align-items: center; gap: 7px; padding: 10px 20px; border-radius: 10px; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.2s; border: none; }
    .gm-btn-primary { background: ${primary}; color: #fff; box-shadow: 0 2px 10px ${primary}44; }
    .gm-btn-primary:hover { opacity: 0.9; transform: translateY(-1px); }
    .gm-btn-wa { background: #25D366; color: #fff; }
    .gm-btn-wa:hover { opacity: 0.9; transform: translateY(-1px); }
    .gm-btn-outline { background: transparent; color: ${primary}; border: 1.5px solid ${primary}22; }
    .gm-btn-outline:hover { background: ${primary}08; border-color: ${primary}; }

    /* Hero */
    .gm-hero { padding: 80px 20px 90px; background: linear-gradient(160deg, #f8faff 0%, #fff 50%, #f8f4ff 100%); position: relative; overflow: hidden; }
    .gm-hero::before { content: ''; position: absolute; top: -100px; right: -100px; width: 500px; height: 500px; border-radius: 50%; z-index: 1; background: radial-gradient(circle, ${primary}10 0%, transparent 70%); pointer-events: none; }
    .gm-hero::after { content: ''; position: absolute; bottom: -80px; left: -80px; width: 400px; height: 400px; border-radius: 50%; z-index: 1; background: radial-gradient(circle, ${secondary}10 0%, transparent 70%); pointer-events: none; }
    .gm-hero-inner { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center; position: relative; z-index: 3; }
    .gm-hero-text { }
    .gm-hero-badge { display: inline-flex; align-items: center; gap: 7px; background: ${primary}10; color: ${primary}; border: 1px solid ${primary}20; padding: 6px 14px; border-radius: 999px; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
    .gm-hero-title { font-size: clamp(28px,4.5vw,52px); font-weight: 800; color: #0f172a; line-height: 1.1; margin-bottom: 18px; letter-spacing: -1px; }
    .gm-hero-title span { background: linear-gradient(135deg, ${primary}, ${secondary}); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
    .gm-hero-tagline { font-size: 17px; color: #475569; margin-bottom: 36px; line-height: 1.7; max-width: 460px; }
    .gm-hero-actions { display: flex; gap: 12px; flex-wrap: wrap; }
    .gm-hero-cta { display: inline-flex; align-items: center; gap: 8px; padding: 14px 28px; border-radius: 12px; font-weight: 700; font-size: 16px; cursor: pointer; transition: all 0.2s; border: none; }
    .gm-hero-cta-primary { background: linear-gradient(135deg, ${primary}, ${primary}dd); color: #fff; box-shadow: 0 4px 20px ${primary}44; }
    .gm-hero-cta-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 28px ${primary}55; }
    .gm-hero-cta-secondary { background: #fff; color: #475569; border: 1.5px solid #e2e8f0; }
    .gm-hero-cta-secondary:hover { border-color: ${primary}44; color: ${primary}; }

    /* Stats card */
    .gm-hero-stats { background: #fff; border: 1.5px solid #f1f5f9; border-radius: 24px; padding: 32px; box-shadow: 0 8px 40px rgba(0,0,0,0.08); display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    .gm-hero-stat { text-align: center; }
    .gm-hero-stat-num { font-size: 32px; font-weight: 900; background: linear-gradient(135deg, ${primary}, ${secondary}); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; line-height: 1; margin-bottom: 6px; }
    .gm-hero-stat-lbl { font-size: 13px; color: #64748b; font-weight: 500; }
    .gm-hero-stat-divider { width: 1px; background: #f1f5f9; }

    /* Section */
    .gm-section { padding: 80px 20px; }
    .gm-section-light { background: #f8fafc; }
    .gm-section-dark { background: linear-gradient(135deg, #0f172a, #1e293b); }
    .gm-container { max-width: 1100px; margin: 0 auto; }
    .gm-section-header { text-align: center; margin-bottom: 56px; }
    .gm-section-label { font-size: 12px; font-weight: 700; color: ${primary}; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 10px; }
    .gm-section-title { font-size: clamp(22px,4vw,38px); font-weight: 800; color: #0f172a; line-height: 1.2; margin-bottom: 12px; }
    .gm-section-title-light { color: #fff; }
    .gm-section-desc { font-size: 16px; color: #64748b; max-width: 540px; margin: 0 auto; }

    /* Services grid */
    .gm-services-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 24px; }
    .gm-service-card { background: #fff; border: 1.5px solid #f1f5f9; border-radius: 20px; padding: 28px; transition: all 0.25s; }
    .gm-service-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.1); border-color: ${primary}30; }
    .gm-service-icon { width: 56px; height: 56px; border-radius: 16px; background: linear-gradient(135deg, ${primary}15, ${secondary}15); display: flex; align-items: center; justify-content: center; font-size: 28px; margin-bottom: 18px; }
    .gm-service-name { font-size: 17px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
    .gm-service-desc { font-size: 14px; color: #64748b; line-height: 1.6; margin-bottom: 14px; }
    .gm-service-price { display: inline-flex; align-items: center; gap: 4px; background: ${primary}10; color: ${primary}; border: 1px solid ${primary}20; padding: 4px 12px; border-radius: 999px; font-size: 14px; font-weight: 700; }

    /* Process steps */
    .gm-steps { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 32px; position: relative; }
    .gm-steps::before { content: ''; position: absolute; top: 28px; left: calc(16.6% + 28px); right: calc(16.6% + 28px); height: 2px; background: linear-gradient(90deg, ${primary}30, ${primary}50, ${primary}30); }
    .gm-step { text-align: center; position: relative; }
    .gm-step-num { width: 56px; height: 56px; border-radius: 50%; background: linear-gradient(135deg, ${primary}, ${secondary}); color: #fff; font-size: 20px; font-weight: 900; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; box-shadow: 0 4px 16px ${primary}44; }
    .gm-step-title { font-size: 16px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
    .gm-step-desc { font-size: 14px; color: #64748b; line-height: 1.6; }

    /* Contact */
    .gm-contact-grid { display: grid; grid-template-columns: 1fr 1.3fr; gap: 60px; align-items: start; }
    .gm-contact-info h2 { font-size: clamp(22px,3.5vw,34px); font-weight: 800; color: #fff; margin-bottom: 16px; }
    .gm-contact-info p { font-size: 16px; color: rgba(255,255,255,0.65); margin-bottom: 32px; line-height: 1.8; }
    .gm-contact-items { display: flex; flex-direction: column; gap: 18px; }
    .gm-contact-item { display: flex; align-items: center; gap: 14px; }
    .gm-contact-item-icon { width: 44px; height: 44px; border-radius: 12px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
    .gm-contact-item-label { font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 1px; }
    .gm-contact-item-value { font-size: 15px; font-weight: 600; color: #fff; }
    .gm-contact-form-wrap { background: #fff; border-radius: 24px; padding: 36px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
    .gm-contact-form-title { font-size: 20px; font-weight: 700; color: #0f172a; margin-bottom: 6px; }
    .gm-contact-form-sub { font-size: 14px; color: #64748b; margin-bottom: 24px; }

    /* Footer */
    .gm-footer { background: #0f172a; color: #94a3b8; padding: 40px 20px; }
    .gm-footer-inner { max-width: 1100px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
    .gm-footer-brand { display: flex; align-items: center; gap: 10px; }
    .gm-footer-name { font-size: 16px; font-weight: 700; color: #fff; }
    .gm-footer-loc { font-size: 13px; color: #475569; }
    .gm-footer-copy { font-size: 12px; color: #334155; text-align: right; }
    .gm-footer-copy a { color: ${primary}; }

    /* WA float */
    .gm-wa-float { position: fixed; bottom: 24px; right: 24px; z-index: 999; }
    .gm-wa-float-btn { display: flex; align-items: center; gap: 10px; background: #25D366; color: #fff; padding: 14px 20px; border-radius: 999px; font-weight: 700; font-size: 14px; box-shadow: 0 4px 20px rgba(37,211,102,0.4); transition: all 0.2s; border: none; cursor: pointer; }
    .gm-wa-float-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(37,211,102,0.5); }

    /* Testimonials */
    .gm-testimonials-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 24px; }
    .gm-testimonial-card { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); border-radius: 16px; padding: 24px; }
    .gm-stars { color: #f59e0b; font-size: 16px; margin-bottom: 12px; letter-spacing: 2px; }
    .gm-testimonial-text { font-size: 15px; color: rgba(255,255,255,0.75); line-height: 1.7; margin-bottom: 16px; font-style: italic; }
    .gm-testimonial-author { font-size: 14px; font-weight: 700; color: #fff; }
    .gm-testimonial-desig { font-size: 12px; color: rgba(255,255,255,0.4); margin-top: 2px; }
    /* Business hours */
    .gm-hours-row { display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid rgba(255,255,255,0.08); font-size: 14px; }
    .gm-hours-day { font-weight: 600; color: rgba(255,255,255,0.8); min-width: 90px; }
    .gm-hours-time { color: rgba(255,255,255,0.5); }
    .gm-hours-closed { color: #ef4444; font-weight: 600; }

    @media (max-width: 900px) {
      .gm-hero-inner { grid-template-columns: 1fr; gap: 40px; }
      .gm-hero-stats { display: none; }
      .gm-steps { grid-template-columns: 1fr; gap: 20px; }
      .gm-steps::before { display: none; }
      .gm-contact-grid { grid-template-columns: 1fr; gap: 36px; }
    }
    @media (max-width: 768px) {
      .gm-nav-actions .gm-btn-outline { display: none; }
      .gm-footer-inner { flex-direction: column; align-items: flex-start; }
      .gm-footer-copy { text-align: left; }
    }
    @media (max-width: 480px) {
      .gm-section { padding: 56px 16px; }
      .gm-hero { padding: 60px 16px 72px; }
    }
  `;

  const metaPixelScript = site.metaPixelId ? `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${site.metaPixelId}');fbq('track','PageView');` : null;
  const gtmScript = site.googleTagId ? `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${site.googleTagId}');` : null;

  const steps: [string, string, string][] = [
    ['1', 'Book Online', `Fill the form or WhatsApp us to schedule your ${meta.verb}.`],
    ['2', 'Visit Us', `We confirm your slot and welcome you at ${site.businessName}.`],
    ['3', 'Get Results', 'Leave satisfied with professional, personalised service.'],
  ];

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
              <img src={site.logoUrl} alt={site.businessName} style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover' }} />
            ) : (
              <div className="gm-nav-icon">{site.businessName.charAt(0).toUpperCase()}</div>
            )}
            <span className="gm-nav-name">{site.businessName}</span>
          </div>
          <div className="gm-nav-actions">
            {site.phone && <a href={`tel:${site.phone}`} className="gm-btn gm-btn-outline">📞 Call Us</a>}
            <a href="#contact" className="gm-btn gm-btn-primary">{meta.cta} →</a>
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
        {heroVideo && <div style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'linear-gradient(135deg,rgba(0,0,0,0.6) 0%,rgba(0,0,0,0.38) 100%)', pointerEvents: 'none' }} />}
        <div className="gm-hero-inner" style={heroVideo ? { color: '#fff' } : undefined}>
          <div className="gm-hero-text">
            <div className="gm-hero-badge">{emoji} {site.city}, {site.state}</div>
            <h1 className="gm-hero-title">
              {site.businessName}<br />
              <span>— Your Trusted Expert</span>
            </h1>
            {(site.tagline || site.description) && (
              <p className="gm-hero-tagline">
                {site.tagline ?? (site.description && site.description.length > 130 ? site.description.slice(0, 130) + '…' : site.description)}
              </p>
            )}
            <div className="gm-hero-actions">
              <a href="#contact" className="gm-hero-cta gm-hero-cta-primary">{meta.cta} →</a>
              {waLink && (
                <a href={waLink} target="_blank" rel="noopener" className="gm-hero-cta gm-hero-cta-secondary">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
                  {tr.whatsappUs}
                </a>
              )}
            </div>
          </div>
          <div className="gm-hero-stats">
            {[
              { num: '500+', lbl: 'Happy Clients' },
              { num: '5★', lbl: 'Avg. Rating' },
              { num: '10+', lbl: 'Years Exp.' },
              { num: '100%', lbl: 'Satisfaction' },
            ].map(({ num, lbl }) => (
              <div key={lbl} className="gm-hero-stat">
                <div className="gm-hero-stat-num">{num}</div>
                <div className="gm-hero-stat-lbl">{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      {site.products.length > 0 && (
        <section className="gm-section gm-section-light">
          <div className="gm-container">
            <div className="gm-section-header">
              <div className="gm-section-label">What We Offer</div>
              <h2 className="gm-section-title">Our Services</h2>
              <p className="gm-section-desc">Professional, results-driven services tailored to your needs.</p>
            </div>
            <div className="gm-services-grid">
              {site.products.map((p, i) => {
                const icons = ['✨', '💆', '🏥', '📋', '🎯', '🔬', '💡', '🌟', '⚡', '🎓', '🏋️', '💼'];
                return (
                  <div key={p.id} className="gm-service-card">
                    <div className="gm-service-icon">{icons[i % icons.length]}</div>
                    <div className="gm-service-name">{p.name}</div>
                    {p.description && <div className="gm-service-desc">{p.description}</div>}
                    {p.price && (
                      <div className="gm-service-price">
                        ₹{Number(p.price).toLocaleString('en-IN')}
                        {p.priceUnit && <span style={{ fontSize: '12px', fontWeight: 500, opacity: 0.75 }}> {p.priceUnit}</span>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* HOW IT WORKS */}
      <section className="gm-section">
        <div className="gm-container">
          <div className="gm-section-header">
            <div className="gm-section-label">How It Works</div>
            <h2 className="gm-section-title">Simple. Fast. Effective.</h2>
            <p className="gm-section-desc">3 easy steps to get the professional service you deserve.</p>
          </div>
          <div className="gm-steps">
            {steps.map(([num, title, desc]) => (
              <div key={num} className="gm-step">
                <div className="gm-step-num">{num}</div>
                <div className="gm-step-title">{title}</div>
                <div className="gm-step-desc">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      {(site.description || site.usp) && (
        <section className="gm-section gm-section-light">
          <div className="gm-container">
            <div style={{ maxWidth: 760, margin: '0 auto', textAlign: 'center' }}>
              <div className="gm-section-label">About Us</div>
              <h2 className="gm-section-title">Why Choose {site.businessName}?</h2>
              {site.description && <p style={{ fontSize: 17, color: '#475569', lineHeight: 1.9, marginBottom: 20 }}>{site.description}</p>}
              {site.usp && <p style={{ fontSize: 17, fontWeight: 600, color: '#334155', lineHeight: 1.7 }}>{site.usp}</p>}
              {site.targetAudience && (
                <p style={{ fontSize: 14, color: '#94a3b8', marginTop: 12 }}>Serving: {site.targetAudience}</p>
              )}
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', marginTop: 32 }}>
                {[['✅','Certified Professionals'],['⚡','Quick Turnaround'],['💯','Satisfaction Guaranteed'],['📍',`Based in ${site.city}`]].map(([icon, text]) => (
                  <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 12, padding: '10px 18px', fontSize: 14, fontWeight: 600, color: '#334155' }}>
                    <span>{icon}</span>{text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TESTIMONIALS */}
      {hasTestimonials && (
        <section className="gm-section gm-section-dark">
          <div className="gm-container">
            <div className="gm-section-header">
              <div className="gm-section-label">Client Reviews</div>
              <h2 className="gm-section-title" style={{ color: '#fff' }}>What Our Clients Say</h2>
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

      {/* CONTACT / BOOKING */}
      <section id="contact" className="gm-section gm-section-dark">
        <div className="gm-container">
          <div className="gm-contact-grid">
            <div className="gm-contact-info">
              <div className="gm-section-label">{meta.cta}</div>
              <h2>Ready to Get Started?</h2>
              <p>Reach out and we'll confirm your {meta.verb} within hours. Same-day slots often available.</p>
              <div className="gm-contact-items">
                {site.phone && (
                  <a href={`tel:${site.phone}`} className="gm-contact-item" style={{ textDecoration: 'none' }}>
                    <div className="gm-contact-item-icon">📞</div>
                    <div><div className="gm-contact-item-label">Call</div><div className="gm-contact-item-value">{site.phone}</div></div>
                  </a>
                )}
                {waLink && (
                  <a href={waLink} target="_blank" rel="noopener" className="gm-contact-item" style={{ textDecoration: 'none' }}>
                    <div className="gm-contact-item-icon">💬</div>
                    <div><div className="gm-contact-item-label">WhatsApp</div><div className="gm-contact-item-value">Chat instantly</div></div>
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
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4 }}>Business Hours</div>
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
            <div className="gm-contact-form-wrap">
              <div className="gm-contact-form-title">{meta.formTitle}</div>
              <div className="gm-contact-form-sub">We'll get back to you within 2 hours.</div>
              <LeadForm slug={slug} primaryColor={primary} phone={site.phone} />
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="gm-footer">
        <div className="gm-footer-inner">
          <div className="gm-footer-brand">
            <div style={{ width: 36, height: 36, borderRadius: 10, background: `linear-gradient(135deg, ${primary}, ${secondary})`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 16, flexShrink: 0 }}>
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
      {waLink && (
        <div className="gm-wa-float">
          <a href={waLink} target="_blank" rel="noopener" className="gm-wa-float-btn">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d={WA_PATH} /></svg>
            {meta.cta}
          </a>
        </div>
      )}
    </div>
  );
}
