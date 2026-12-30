import LeadForm from '../LeadForm';
import VisitTracker from '../VisitTracker';
import type { SiteData } from '../types';
import { waProductLink } from './waUtils';
import { getT } from './translations';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

const DEMO_LISTINGS = [
  { name: '3BHK Apartment',       area: '1,450 sq ft', price: '₹85 Lakh',  badge: 'Ready to Move', emoji: '🏢', loc: 'Andheri West' },
  { name: '2BHK Flat',            area: '980 sq ft',   price: '₹52 Lakh',  badge: 'New Launch',    emoji: '🏠', loc: 'Powai' },
  { name: 'Commercial Office',    area: '2,200 sq ft', price: '₹1.8 Cr',   badge: 'Premium',       emoji: '🏗️', loc: 'BKC' },
  { name: '4BHK Villa',           area: '3,100 sq ft', price: '₹2.4 Cr',   badge: 'Exclusive',     emoji: '🏡', loc: 'Juhu' },
  { name: '1BHK Studio',          area: '480 sq ft',   price: '₹28 Lakh',  badge: 'Ready to Move', emoji: '🏘️', loc: 'Thane' },
  { name: 'Shop / Retail Space',  area: '350 sq ft',   price: '₹18 Lakh',  badge: null,            emoji: '🏪', loc: 'Borivali' },
];

export default function RealEstateTemplate({ site }: { site: SiteData }) {
  const tr = getT(site.language);
  const primary = '#1E3A5F'; // deep navy
  const accent  = '#E07B39'; // warm orange
  const cream   = '#FAFAF8';

  const displayListings = site.products && site.products.length > 0
    ? site.products.slice(0, 6).map((p, i) => ({
        name:    p.name,
        area:    '',
        price:   p.price ? `₹${Number(p.price).toLocaleString('en-IN')}` : '',
        badge:   null as string | null,
        emoji:   DEMO_LISTINGS[i % DEMO_LISTINGS.length].emoji,
        loc:     site.city,
        imageUrl: p.imageUrl,
        desc:    p.description ?? '',
      }))
    : DEMO_LISTINGS;

  const hasTestimonials = site.testimonials && site.testimonials.length > 0;

  return (
    <div id="gm-realestate" style={{ fontFamily: "'Inter', 'Helvetica Neue', sans-serif", background: cream, color: primary, minHeight: '100vh' }}>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700&display=swap');
        #gm-realestate * { box-sizing: border-box; margin: 0; padding: 0; }
        #gm-realestate a { text-decoration: none; color: inherit; }
        #gm-realestate img { max-width: 100%; display: block; }

        .re-nav {
          position: sticky; top: 0; z-index: 100; background: rgba(30,58,95,0.97); backdrop-filter: blur(12px);
          display: flex; align-items: center; justify-content: space-between; padding: 0 32px; height: 68px;
        }
        .re-logo { display: flex; align-items: center; gap: 10px; }
        .re-logo img { height: 36px; width: auto; }
        .re-logo-name { font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 700; color: #fff; }
        .re-nav-links { display: flex; gap: 28px; }
        .re-nav-links a { font-size: 13px; color: rgba(255,255,255,0.65); font-weight: 400; transition: color 0.2s; }
        .re-nav-links a:hover { color: #fff; }
        .re-nav-cta { background: ${accent}; color: #fff; padding: 10px 22px; border-radius: 6px; font-size: 13px; font-weight: 600; transition: background 0.2s, transform 0.1s; }
        .re-nav-cta:hover { background: #c96b2a; transform: translateY(-1px); }

        .re-hero { background: linear-gradient(135deg, ${primary} 60%, #2A5080 100%); min-height: 85vh; display: flex; align-items: center; position: relative; overflow: hidden; }
        .re-hero-bg { position: absolute; inset: 0; background: url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M20 0L0 20h40zM0 20L20 40h-20zM40 20L20 40h20z'/%3E%3C/g%3E%3C/svg%3E"); }
        .re-hero-inner { position: relative; z-index: 2; padding: 60px 32px; max-width: 1100px; margin: 0 auto; width: 100%; display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 64px; align-items: center; }
        .re-hero h1 { font-family: 'Sora', sans-serif; font-size: 52px; font-weight: 700; line-height: 1.1; color: #fff; margin-bottom: 20px; }
        .re-hero h1 span { color: ${accent}; }
        .re-hero p { color: rgba(255,255,255,0.65); font-size: 16px; line-height: 1.7; margin-bottom: 32px; max-width: 420px; }
        .re-hero-btn { display: inline-flex; align-items: center; gap: 8px; background: ${accent}; color: #fff; padding: 15px 30px; border-radius: 6px; font-size: 14px; font-weight: 600; transition: background 0.2s, transform 0.1s; }
        .re-hero-btn:hover { background: #c96b2a; transform: translateY(-1px); }
        .re-hero-btn.ghost { background: transparent; border: 1.5px solid rgba(255,255,255,0.3); color: rgba(255,255,255,0.8); margin-left: 12px; }
        .re-hero-btn.ghost:hover { border-color: #fff; color: #fff; }
        .re-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 44px; }
        .re-stat { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 20px 16px; text-align: center; }
        .re-stat-num { font-family: 'Sora', sans-serif; font-size: 28px; font-weight: 700; color: ${accent}; margin-bottom: 4px; }
        .re-stat-label { font-size: 11px; color: rgba(255,255,255,0.5); font-weight: 400; }
        .re-hero-visual { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); border-radius: 20px; padding: 32px; text-align: center; }
        .re-hero-visual-icon { font-size: 72px; margin-bottom: 20px; }
        .re-hero-visual-title { font-family: 'Sora', sans-serif; font-size: 20px; font-weight: 600; color: #fff; margin-bottom: 10px; }
        .re-hero-visual-sub { font-size: 13px; color: rgba(255,255,255,0.5); line-height: 1.6; }

        .re-section { padding: 72px 32px; max-width: 1100px; margin: 0 auto; }
        .re-label { font-size: 11px; font-weight: 600; letter-spacing: 2.5px; text-transform: uppercase; color: ${accent}; margin-bottom: 10px; }
        .re-title { font-family: 'Sora', sans-serif; font-size: 38px; font-weight: 700; color: ${primary}; margin-bottom: 8px; }
        .re-sub { font-size: 15px; color: #5A6A7A; font-weight: 400; line-height: 1.6; margin-bottom: 48px; max-width: 500px; }

        .re-listings-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px; }
        .re-listing-card { background: #fff; border-radius: 16px; overflow: hidden; border: 1px solid #E8EDF2; transition: transform 0.2s, box-shadow 0.2s; }
        .re-listing-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(30,58,95,0.1); }
        .re-listing-img { aspect-ratio: 16/9; background: linear-gradient(135deg, #D5E5F5, #E8EDF5); display: flex; align-items: center; justify-content: center; font-size: 48px; position: relative; overflow: hidden; }
        .re-listing-img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .re-listing-badge { position: absolute; top: 12px; left: 12px; background: ${accent}; color: #fff; font-size: 10px; font-weight: 700; letter-spacing: 0.5px; padding: 3px 10px; border-radius: 50px; }
        .re-listing-info { padding: 18px 20px 20px; }
        .re-listing-name { font-family: 'Sora', sans-serif; font-size: 17px; font-weight: 700; color: ${primary}; margin-bottom: 6px; }
        .re-listing-loc { font-size: 13px; color: #7A8A9A; margin-bottom: 10px; }
        .re-listing-meta { display: flex; justify-content: space-between; align-items: center; padding-top: 12px; border-top: 1px solid #EDF0F3; }
        .re-listing-price { font-family: 'Sora', sans-serif; font-size: 19px; font-weight: 700; color: ${primary}; }
        .re-listing-area { font-size: 12px; color: #7A8A9A; font-weight: 400; }
        .re-listing-cta { display: block; text-align: center; margin-top: 12px; padding: 9px; background: ${primary}0D; color: ${primary}; font-size: 12px; font-weight: 600; border-radius: 8px; transition: background 0.2s; border: 1px solid ${primary}22; }
        .re-listing-cta:hover { background: ${primary}1A; }

        .re-services { background: #F0F5FA; padding: 72px 32px; }
        .re-services-inner { max-width: 1100px; margin: 0 auto; }
        .re-services-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; }
        .re-service-card { background: #fff; border-radius: 16px; padding: 28px 22px; border: 1px solid #E8EDF2; }
        .re-service-emoji { font-size: 36px; margin-bottom: 14px; }
        .re-service-name { font-family: 'Sora', sans-serif; font-size: 17px; font-weight: 700; color: ${primary}; margin-bottom: 8px; }
        .re-service-desc { font-size: 13px; color: #5A6A7A; line-height: 1.6; }

        .re-testimonials-wrap { background: ${primary}; padding: 72px 32px; }
        .re-testimonials-inner { max-width: 1100px; margin: 0 auto; }
        .re-testi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
        .re-testi-card { background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 28px; }
        .re-testi-stars { color: ${accent}; font-size: 14px; letter-spacing: 2px; margin-bottom: 14px; }
        .re-testi-text { font-size: 14px; color: rgba(255,255,255,0.65); line-height: 1.7; margin-bottom: 20px; font-style: italic; }
        .re-testi-name { font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 600; color: #fff; }

        .re-cta-band { background: ${accent}; padding: 56px 32px; text-align: center; }
        .re-cta-h2 { font-family: 'Sora', sans-serif; font-size: 36px; font-weight: 700; color: #fff; margin-bottom: 12px; }
        .re-cta-p { font-size: 16px; color: rgba(255,255,255,0.8); margin-bottom: 28px; }

        .re-contact-wrap { padding: 72px 32px; max-width: 700px; margin: 0 auto; text-align: center; }

        .re-footer { background: #0D1F33; padding: 48px 32px 24px; }
        .re-footer-inner { max-width: 1100px; margin: 0 auto; }
        .re-footer-bottom { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 20px; }
        .re-footer-copy { font-size: 12px; color: rgba(255,255,255,0.3); }
        .re-footer-name { font-family: 'Sora', sans-serif; font-size: 20px; font-weight: 700; color: #fff; margin-bottom: 8px; }
        .re-footer-desc { font-size: 13px; color: rgba(255,255,255,0.4); margin-bottom: 32px; max-width: 320px; line-height: 1.6; }

        .re-wa { position: fixed; bottom: 24px; right: 24px; z-index: 999; width: 56px; height: 56px; background: #25D366; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 20px rgba(37,211,102,0.4); transition: transform 0.2s; }
        .re-wa:hover { transform: scale(1.1); }
        .re-wa svg { width: 28px; height: 28px; fill: #fff; }

        @media (max-width: 768px) {
          .re-hero-inner { grid-template-columns: 1fr; }
          .re-hero h1 { font-size: 36px; }
          .re-hero-visual { display: none; }
          .re-nav-links { display: none; }
          .re-title { font-size: 30px; }
          .re-stats { grid-template-columns: 1fr 1fr; }
        }
      `}</style>

      <VisitTracker slug={site.slug} />

      <nav className="re-nav">
        <div className="re-logo">
          {site.logoUrl && <img src={site.logoUrl} alt={site.businessName} />}
          <span className="re-logo-name">{site.businessName}</span>
        </div>
        <div className="re-nav-links">
          <a href="#listings">Listings</a>
          <a href="#services">Services</a>
          <a href="#testimonials">About</a>
          <a href="#contact">Contact</a>
        </div>
        {site.waLink
          ? <a href={site.waLink} target="_blank" rel="noopener" className="re-nav-cta">{tr.bookNow}</a>
          : <a href="#contact" className="re-nav-cta">{tr.bookNow}</a>}
      </nav>

      <section className="re-hero">
        <div className="re-hero-bg" />
        <div className="re-hero-inner">
          <div>
            <h1>Find Your <span>Dream</span> Property in {site.city}</h1>
            <p>{site.description ?? 'Trusted real estate experts helping you buy, sell and rent properties across the city. Free consultation, zero stress.'}</p>
            <div>
              {site.waLink
                ? <a href={site.waLink} target="_blank" rel="noopener" className="re-hero-btn">💬 {tr.bookNow}</a>
                : null}
              <a href="#listings" className="re-hero-btn ghost">{tr.properties}</a>
            </div>
            <div className="re-stats">
              {[
                { num: '500+', label: 'Properties Sold' },
                { num: '12+',  label: 'Years Experience' },
                { num: '98%',  label: 'Client Satisfaction' },
              ].map(s => (
                <div key={s.num} className="re-stat">
                  <div className="re-stat-num">{s.num}</div>
                  <div className="re-stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="re-hero-visual">
            <div className="re-hero-visual-icon">🏠</div>
            <div className="re-hero-visual-title">Looking to buy or sell?</div>
            <div className="re-hero-visual-sub">
              Contact us for a <strong style={{ color: '#fff' }}>free property consultation</strong>.
              We cover residential, commercial and plot properties in {site.city}.
            </div>
            {site.waLink && (
              <a href={site.waLink} target="_blank" rel="noopener"
                style={{ display: 'block', marginTop: '20px', background: 'rgba(255,255,255,0.1)', color: '#fff', padding: '12px', borderRadius: '10px', fontSize: '13px', fontWeight: '600', border: '1px solid rgba(255,255,255,0.15)' }}>
                Get a free valuation →
              </a>
            )}
          </div>
        </div>
      </section>

      <section id="listings" className="re-section">
        <div className="re-label">Properties</div>
        <div className="re-title">Featured Listings</div>
        <div className="re-sub">Hand-picked properties that match the most popular requirements.</div>
        <div className="re-listings-grid">
          {displayListings.map((p, i) => (
            <div key={i} className="re-listing-card">
              <div className="re-listing-img">
                {(p as any).imageUrl ? <img src={(p as any).imageUrl} alt={p.name} /> : p.emoji}
                {p.badge && <span className="re-listing-badge">{p.badge}</span>}
              </div>
              <div className="re-listing-info">
                <div className="re-listing-name">{p.name}</div>
                <div className="re-listing-loc">📍 {p.loc}</div>
                {(p as any).desc && <div style={{ fontSize: '13px', color: '#7A8A9A', marginBottom: '8px' }}>{(p as any).desc}</div>}
                <div className="re-listing-meta">
                  {p.price && <div className="re-listing-price">{p.price}</div>}
                  {p.area && <div className="re-listing-area">{p.area}</div>}
                </div>
                {site.waLink && (
                  <a href={waProductLink(site.waLink, p.name, p.price, 'book') ?? site.waLink} target="_blank" rel="noopener" className="re-listing-cta">
                    Schedule a Site Visit →
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="re-services">
        <div className="re-services-inner">
          <div className="re-label">Our Services</div>
          <div className="re-title" style={{ marginBottom: '8px' }}>Everything under one roof</div>
          <div className="re-sub">From finding the right property to paperwork — we handle it all.</div>
          <div className="re-services-grid">
            {[
              { emoji: '🏠', name: 'Buy & Sell',         desc: 'Expert guidance for residential and commercial property transactions' },
              { emoji: '🔑', name: 'Rentals',            desc: 'Find the right tenant or the right home to rent — quickly and safely' },
              { emoji: '📋', name: 'Legal & Paperwork',  desc: 'Complete documentation, registration and legal support' },
              { emoji: '💰', name: 'Home Loans',         desc: 'Get the best home loan rates through our banking network' },
              { emoji: '📊', name: 'Property Valuation', desc: 'Free, accurate market valuation by certified experts' },
              { emoji: '🏗️', name: 'Under Construction', desc: 'New project launches, pre-launch rates and payment plans' },
            ].map((s, i) => (
              <div key={i} className="re-service-card">
                <div className="re-service-emoji">{s.emoji}</div>
                <div className="re-service-name">{s.name}</div>
                <div className="re-service-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {hasTestimonials && (
        <section id="testimonials" className="re-testimonials-wrap">
          <div className="re-testimonials-inner">
            <div className="re-label" style={{ color: `${accent}` }}>Client Stories</div>
            <div className="re-title" style={{ color: '#fff', marginBottom: '8px' }}>Trusted by hundreds of families</div>
            <div className="re-sub" style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '40px' }}>Don't just take our word for it.</div>
            <div className="re-testi-grid">
              {site.testimonials.map((t, i) => (
                <div key={i} className="re-testi-card">
                  <div className="re-testi-stars">{'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}</div>
                  <p className="re-testi-text">"{t.text}"</p>
                  <div className="re-testi-name">{t.name}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="re-cta-band">
        <div className="re-cta-h2">Ready to find your dream property?</div>
        <p className="re-cta-p">Book a free consultation today — no commitment, just expert advice.</p>
        {site.waLink && (
          <a href={site.waLink} target="_blank" rel="noopener"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#fff', color: accent, padding: '15px 32px', borderRadius: '8px', fontWeight: '700', fontSize: '14px' }}>
            💬 {tr.bookNow}
          </a>
        )}
      </div>

      <section id="contact" className="re-contact-wrap">
        <div className="re-label">Get in Touch</div>
        <div className="re-title" style={{ marginBottom: '12px' }}>Send an enquiry</div>
        <p style={{ color: '#5A6A7A', fontSize: '14px', marginBottom: '32px' }}>
          Tell us what you're looking for and our team will get back to you within 2 hours.
        </p>
        <LeadForm
          slug={site.slug}
          primaryColor={primary}
          phone={site.phone}
        />
      </section>

      <footer className="re-footer">
        <div className="re-footer-inner">
          <div className="re-footer-name">{site.businessName}</div>
          <div className="re-footer-desc">{site.description ?? `Your trusted real estate partner in ${site.city}.`}</div>
          <div className="re-footer-bottom">
            <span className="re-footer-copy">© {new Date().getFullYear()} {site.businessName}. All rights reserved.</span>
            <span className="re-footer-copy">Powered by GrowthMark</span>
          </div>
        </div>
      </footer>

      {site.waLink && (
        <a href={site.waLink} target="_blank" rel="noopener" className="re-wa" aria-label="WhatsApp">
          <svg viewBox="0 0 24 24"><path d={WA_PATH} /></svg>
        </a>
      )}
    </div>
  );
}
