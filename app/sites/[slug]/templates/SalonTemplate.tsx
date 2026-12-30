import LeadForm from '../LeadForm';
import BookingForm from '../BookingForm';
import VisitTracker from '../VisitTracker';
import type { SiteData } from '../types';
import { waProductLink } from './waUtils';
import { resolveTheme } from '../applyAiTheme';
import { getT } from './translations';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

const DAYS_ORDER = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

function stars(n: number) {
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

const DEMO_SERVICES = [
  { name: 'Haircut & Styling', emoji: '✂️', price: '₹299',  desc: 'Expert cut + blow-dry finish' },
  { name: 'Hair Colour',       emoji: '🎨', price: '₹799',  desc: 'Global or highlights with premium colour' },
  { name: 'Facial',            emoji: '✨', price: '₹499',  desc: 'Deep cleanse, scrub & hydration facial' },
  { name: 'Bridal Makeup',     emoji: '👰', price: '₹3,999',desc: 'HD makeup for your special day' },
  { name: 'Manicure',          emoji: '💅', price: '₹249',  desc: 'Shape, buff & polish — your choice of shade' },
  { name: 'Pedicure',          emoji: '🦶', price: '₹299',  desc: 'Foot soak, scrub & relaxing massage' },
  { name: 'Waxing',            emoji: '🌿', price: '₹199',  desc: 'Full arms or full legs with soothing lotion' },
  { name: 'Head Massage',      emoji: '💆', price: '₹349',  desc: 'Stress-relieving oil massage + scalp care' },
];

const DEMO_TESTIMONIALS = [
  { name: 'Priya Sharma',   rating: 5, text: 'Got my bridal makeup done here — absolutely loved the result! The team is so professional and skilled.' },
  { name: 'Anjali Verma',   rating: 5, text: 'Best salon in the area. The haircut was perfect and the head massage was so relaxing. Coming back every month!' },
  { name: 'Meera Joshi',    rating: 5, text: 'Very hygienic, friendly staff, and my facial left my skin glowing for days. Highly recommend!' },
];

const WHY_US = [
  { emoji: '👩‍🎓', title: 'Certified Experts',     desc: 'All stylists trained & certified by top beauty academies' },
  { emoji: '🧴',  title: 'Premium Products',       desc: 'We use only branded, skin-safe products — no compromise' },
  { emoji: '🏡',  title: 'Hygienic & Welcoming',  desc: 'Fully sanitised tools, fresh towels, and a relaxing atmosphere' },
  { emoji: '📅',  title: 'Easy Appointments',      desc: 'WhatsApp us anytime to book a slot that fits your schedule' },
];

export default function SalonTemplate({ site }: { site: SiteData }) {
  const tr = getT(site.language);
  const t = resolveTheme(site);
  const primary   = t.primary;
  const accent    = '#C8907A'; // rose-terracotta accent for salons
  const dark      = '#1A1218'; // near-black for text
  const cream     = '#FDF8F5'; // warm cream background

  const displayServices = site.products && site.products.length > 0
    ? site.products.slice(0, 8).map(p => ({
        name:  p.name,
        emoji: '✂️',
        price: p.price ? `₹${Number(p.price).toLocaleString('en-IN')}` : '',
        desc:  p.description ?? '',
      }))
    : DEMO_SERVICES;

  const displayTestimonials = site.testimonials && site.testimonials.length > 0
    ? site.testimonials
    : DEMO_TESTIMONIALS;

  const hasHours = !!(site.businessHours && Object.keys(site.businessHours).length > 0);

  return (
    <div id="gm-salon" style={{ fontFamily: "'Lato', 'Helvetica Neue', sans-serif", background: cream, color: dark, minHeight: '100vh' }}>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&family=Lato:wght@300;400;700&display=swap');
        #gm-salon * { box-sizing: border-box; margin: 0; padding: 0; }
        #gm-salon a { text-decoration: none; color: inherit; }
        #gm-salon img { max-width: 100%; display: block; }

        .salon-heading { font-family: 'Cormorant Garamond', Georgia, serif; }

        .salon-nav {
          position: sticky; top: 0; z-index: 100;
          background: rgba(26,18,24,0.97); backdrop-filter: blur(12px);
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 24px; height: 64px; gap: 16px;
        }
        .salon-logo { display: flex; align-items: center; gap: 10px; }
        .salon-logo img { height: 36px; width: auto; border-radius: 6px; }
        .salon-logo-text { font-family: 'Cormorant Garamond', serif; font-size: 20px; font-weight: 600; color: #fff; letter-spacing: 1px; }
        .salon-nav-links { display: flex; gap: 28px; align-items: center; }
        .salon-nav-links a { color: rgba(255,255,255,0.75); font-size: 13px; font-weight: 400; letter-spacing: 0.5px; transition: color 0.2s; }
        .salon-nav-links a:hover { color: #fff; }
        .salon-cta-btn {
          background: ${accent}; color: #fff; border: none; padding: 10px 20px;
          font-size: 13px; font-weight: 700; border-radius: 50px; cursor: pointer; letter-spacing: 0.5px;
          transition: background 0.2s, transform 0.1s; white-space: nowrap;
        }
        .salon-cta-btn:hover { background: #b07060; transform: translateY(-1px); }
        .salon-cta-btn.outline {
          background: transparent; color: ${accent}; border: 1.5px solid ${accent};
        }
        .salon-cta-btn.outline:hover { background: ${accent}22; }

        .salon-hero {
          min-height: 88vh; display: flex; align-items: center;
          background: linear-gradient(135deg, ${dark} 55%, #3D1F2E 100%);
          position: relative; overflow: hidden;
        }
        .salon-hero-bg {
          position: absolute; inset: 0;
          background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.025'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
        }
        .salon-hero-inner {
          position: relative; z-index: 2; padding: 60px 24px;
          max-width: 1100px; margin: 0 auto; width: 100%;
          display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center;
        }
        .salon-eyebrow {
          display: inline-flex; align-items: center; gap: 8px;
          background: ${accent}22; border: 1px solid ${accent}44;
          color: ${accent}; font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase;
          padding: 6px 14px; border-radius: 50px; margin-bottom: 20px;
        }
        .salon-hero h1 { font-family: 'Cormorant Garamond', serif; font-size: 56px; font-weight: 600; line-height: 1.1; color: #fff; margin-bottom: 20px; }
        .salon-hero h1 em { font-style: italic; color: ${accent}; }
        .salon-hero p { color: rgba(255,255,255,0.65); font-size: 16px; font-weight: 300; line-height: 1.7; margin-bottom: 32px; }
        .salon-hero-btns { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
        .salon-trust-row { display: flex; gap: 24px; margin-top: 40px; flex-wrap: wrap; }
        .salon-trust-item { display: flex; flex-direction: column; }
        .salon-trust-num { font-family: 'Cormorant Garamond', serif; font-size: 32px; font-weight: 600; color: #fff; line-height: 1; }
        .salon-trust-label { color: rgba(255,255,255,0.5); font-size: 11px; font-weight: 300; letter-spacing: 0.5px; margin-top: 2px; }
        .salon-hero-visual {
          display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
        }
        .salon-hero-tile {
          border-radius: 16px; overflow: hidden; aspect-ratio: 1;
          background: linear-gradient(135deg, ${accent}33, ${accent}11);
          display: flex; align-items: center; justify-content: center;
          font-size: 48px;
        }
        .salon-hero-tile:first-child { grid-column: 1 / -1; aspect-ratio: 2 / 1; }

        /* Services */
        .salon-services { padding: 80px 24px; max-width: 1100px; margin: 0 auto; }
        .salon-section-label { font-size: 11px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase; color: ${accent}; margin-bottom: 10px; }
        .salon-section-title { font-family: 'Cormorant Garamond', serif; font-size: 42px; font-weight: 600; line-height: 1.2; color: ${dark}; margin-bottom: 8px; }
        .salon-section-sub { color: #6B6069; font-size: 15px; font-weight: 300; line-height: 1.6; margin-bottom: 48px; max-width: 500px; }
        .salon-services-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 20px; }
        .salon-service-card {
          background: #fff; border-radius: 20px; padding: 24px 20px;
          border: 1px solid #EDE8E5; transition: transform 0.2s, box-shadow 0.2s; cursor: default;
        }
        .salon-service-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.08); }
        .salon-service-emoji { font-size: 32px; margin-bottom: 14px; }
        .salon-service-name { font-family: 'Cormorant Garamond', serif; font-size: 20px; font-weight: 600; color: ${dark}; margin-bottom: 6px; }
        .salon-service-desc { font-size: 13px; color: #8A7E84; line-height: 1.5; margin-bottom: 16px; }
        .salon-service-price { font-size: 18px; font-weight: 700; color: ${accent}; }
        .salon-service-cta { font-size: 12px; color: ${accent}; font-weight: 600; letter-spacing: 0.5px; cursor: pointer; opacity: 0.7; margin-top: 4px; }

        /* Why us */
        .salon-why { background: ${dark}; padding: 80px 24px; }
        .salon-why-inner { max-width: 1100px; margin: 0 auto; }
        .salon-why-inner .salon-section-label { color: ${accent}; }
        .salon-why-inner .salon-section-title { color: #fff; }
        .salon-why-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 24px; }
        .salon-why-card { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 28px 24px; }
        .salon-why-emoji { font-size: 36px; margin-bottom: 16px; }
        .salon-why-title { font-family: 'Cormorant Garamond', serif; font-size: 20px; font-weight: 600; color: #fff; margin-bottom: 8px; }
        .salon-why-desc { font-size: 13px; color: rgba(255,255,255,0.5); line-height: 1.6; }

        /* Testimonials */
        .salon-testimonials { padding: 80px 24px; max-width: 1100px; margin: 0 auto; }
        .salon-testi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 24px; }
        .salon-testi-card { background: #fff; border-radius: 20px; padding: 28px; border: 1px solid #EDE8E5; }
        .salon-testi-stars { color: ${accent}; font-size: 16px; letter-spacing: 2px; margin-bottom: 14px; }
        .salon-testi-text { font-size: 15px; color: #4A3F44; line-height: 1.65; margin-bottom: 20px; font-style: italic; }
        .salon-testi-name { font-family: 'Cormorant Garamond', serif; font-size: 17px; font-weight: 600; color: ${dark}; }
        .salon-testi-desig { font-size: 12px; color: #9A8E94; margin-top: 2px; }

        /* Hours + Location */
        .salon-info { background: #FDF0EA; padding: 80px 24px; }
        .salon-info-inner { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: start; }
        .salon-hours-title { font-family: 'Cormorant Garamond', serif; font-size: 28px; font-weight: 600; color: ${dark}; margin-bottom: 24px; }
        .salon-hours-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #EDD8CE; font-size: 14px; }
        .salon-hours-day { color: #5A4A50; font-weight: 400; }
        .salon-hours-time { color: ${dark}; font-weight: 700; }
        .salon-hours-time.closed { color: #9A8E94; font-weight: 400; }
        .salon-contact-box { background: ${dark}; border-radius: 24px; padding: 32px; }
        .salon-contact-title { font-family: 'Cormorant Garamond', serif; font-size: 28px; font-weight: 600; color: #fff; margin-bottom: 20px; }
        .salon-contact-row { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 16px; }
        .salon-contact-icon { width: 36px; height: 36px; background: ${accent}22; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
        .salon-contact-text { font-size: 14px; color: rgba(255,255,255,0.65); line-height: 1.5; }
        .salon-contact-text strong { color: #fff; display: block; font-size: 15px; }

        /* Booking form */
        .salon-booking { padding: 80px 24px; max-width: 700px; margin: 0 auto; text-align: center; }
        .salon-booking .salon-section-label { justify-content: center; }

        /* Footer */
        .salon-footer { background: ${dark}; padding: 32px 24px; border-top: 1px solid rgba(255,255,255,0.08); }
        .salon-footer-inner { max-width: 1100px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
        .salon-footer-copy { font-size: 13px; color: rgba(255,255,255,0.4); }
        .salon-footer-link { color: ${accent}; font-size: 13px; }

        /* WhatsApp float */
        .salon-wa { position: fixed; bottom: 24px; right: 24px; z-index: 999;
          width: 56px; height: 56px; background: #25D366; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 20px rgba(37,211,102,0.4); transition: transform 0.2s; }
        .salon-wa:hover { transform: scale(1.1); }
        .salon-wa svg { width: 28px; height: 28px; fill: #fff; }

        @media (max-width: 768px) {
          .salon-hero-inner { grid-template-columns: 1fr; gap: 40px; }
          .salon-hero h1 { font-size: 38px; }
          .salon-hero-visual { display: none; }
          .salon-nav-links { display: none; }
          .salon-info-inner { grid-template-columns: 1fr; }
          .salon-section-title { font-size: 32px; }
        }
      `}</style>

      <VisitTracker slug={site.slug} />

      {/* NAV */}
      <nav className="salon-nav">
        <div className="salon-logo">
          {site.logoUrl && <img src={site.logoUrl} alt={site.businessName} />}
          <span className="salon-logo-text">{site.businessName}</span>
        </div>
        <div className="salon-nav-links">
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <a href="#testimonials">Reviews</a>
          <a href="#contact">Contact</a>
        </div>
        {site.waLink ? (
          <a href={site.waLink} target="_blank" rel="noopener" className="salon-cta-btn">
            {tr.bookAppointment}
          </a>
        ) : (
          <a href="#booking" className="salon-cta-btn">{tr.bookAppointment}</a>
        )}
      </nav>

      {/* HERO */}
      <section className="salon-hero">
        <div className="salon-hero-bg" />
        <div className="salon-hero-inner">
          <div>
            <div className="salon-eyebrow">
              <span>✂️</span>
              <span>{site.city}, {site.state}</span>
            </div>
            <h1 className="salon-heading">
              {site.tagline ?? <>Look your <em>absolute best</em></>}
            </h1>
            <p>{site.description ?? 'Premium beauty services tailored for you. From expert haircuts and facials to bridal packages — we bring out your best.'}</p>
            <div className="salon-hero-btns">
              {site.waLink ? (
                <a href={site.waLink} target="_blank" rel="noopener" className="salon-cta-btn">
                  💬 {tr.bookAppointment}
                </a>
              ) : null}
              <a href="#services" className="salon-cta-btn outline">{tr.ourServices}</a>
            </div>
            <div className="salon-trust-row">
              {[
                { num: '5000+', label: 'Happy Clients' },
                { num: '8+',    label: 'Years of Excellence' },
                { num: '100%',  label: 'Premium Products' },
              ].map(item => (
                <div key={item.num} className="salon-trust-item">
                  <span className="salon-trust-num salon-heading">{item.num}</span>
                  <span className="salon-trust-label">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="salon-hero-visual">
            <div className="salon-hero-tile">💆</div>
            <div className="salon-hero-tile" style={{ aspectRatio: '1' }}>💅</div>
            <div className="salon-hero-tile" style={{ aspectRatio: '1' }}>✂️</div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="salon-services">
        <div className="salon-section-label">Our Services</div>
        <div className="salon-heading salon-section-title">
          Everything you need,<br />all in one place
        </div>
        <div className="salon-section-sub">
          From daily grooming to special occasion makeovers — explore our full menu of beauty services.
        </div>
        <div className="salon-services-grid">
          {displayServices.map((s, i) => (
            <div key={i} className="salon-service-card">
              <div className="salon-service-emoji">{s.emoji}</div>
              <div className="salon-heading salon-service-name">{s.name}</div>
              <div className="salon-service-desc">{s.desc}</div>
              {s.price && <div className="salon-service-price">Starting {s.price}</div>}
              {site.waLink
                ? <a href={waProductLink(site.waLink, s.name, s.price, 'book') ?? site.waLink} target="_blank" rel="noopener" className="salon-service-cta">→ {tr.bookNow}</a>
                : <div className="salon-service-cta">→ {tr.bookNow}</div>
              }
            </div>
          ))}
        </div>
      </section>

      {/* WHY US */}
      <section id="about" className="salon-why">
        <div className="salon-why-inner">
          <div className="salon-section-label">Why Choose Us</div>
          <div className="salon-heading salon-section-title" style={{ color: '#fff', marginBottom: '12px' }}>
            Your beauty,<br />our passion
          </div>
          <div className="salon-section-sub" style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '48px' }}>
            {site.usp ?? 'We believe every client deserves to look and feel their absolute best — every single visit.'}
          </div>
          <div className="salon-why-grid">
            {WHY_US.map((w, i) => (
              <div key={i} className="salon-why-card">
                <div className="salon-why-emoji">{w.emoji}</div>
                <div className="salon-heading salon-why-title">{w.title}</div>
                <div className="salon-why-desc">{w.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      {displayTestimonials.length > 0 && (
        <section id="testimonials" className="salon-testimonials">
          <div className="salon-section-label">Client Love</div>
          <div className="salon-heading salon-section-title">What our clients say</div>
          <div className="salon-section-sub">Don't take our word for it — hear from our happy clients.</div>
          <div className="salon-testi-grid">
            {displayTestimonials.map((t, i) => (
              <div key={i} className="salon-testi-card">
                <div className="salon-testi-stars">{stars(t.rating)}</div>
                <p className="salon-testi-text">"{t.text}"</p>
                <div className="salon-testi-name salon-heading">{t.name}</div>
                {(t as any).designation && (
                  <div className="salon-testi-desig">{(t as any).designation}</div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* HOURS + CONTACT */}
      <section id="contact" className="salon-info">
        <div className="salon-info-inner">
          <div>
            <div className="salon-heading salon-hours-title">Working Hours</div>
            {hasHours ? (
              DAYS_ORDER.map(day => {
                const h = site.businessHours![day];
                if (!h) return null;
                return (
                  <div key={day} className="salon-hours-row">
                    <span className="salon-hours-day">{day}</span>
                    <span className={`salon-hours-time ${h.closed ? 'closed' : ''}`}>
                      {h.closed ? 'Closed' : `${h.open} – ${h.close}`}
                    </span>
                  </div>
                );
              })
            ) : (
              [['Monday – Saturday', '10:00 AM – 8:00 PM'], ['Sunday', '11:00 AM – 6:00 PM']].map(([d, t]) => (
                <div key={d} className="salon-hours-row">
                  <span className="salon-hours-day">{d}</span>
                  <span className="salon-hours-time">{t}</span>
                </div>
              ))
            )}
          </div>
          <div>
            <div className="salon-contact-box">
              <div className="salon-heading salon-contact-title">Get in touch</div>
              {site.address && (
                <div className="salon-contact-row">
                  <div className="salon-contact-icon">📍</div>
                  <div className="salon-contact-text">
                    <strong>Address</strong>
                    {site.address}
                  </div>
                </div>
              )}
              <div className="salon-contact-row">
                <div className="salon-contact-icon">📞</div>
                <div className="salon-contact-text">
                  <strong>Call / WhatsApp</strong>
                  {site.phone}
                </div>
              </div>
              {site.email && (
                <div className="salon-contact-row">
                  <div className="salon-contact-icon">✉️</div>
                  <div className="salon-contact-text">
                    <strong>Email</strong>
                    {site.email}
                  </div>
                </div>
              )}
              {site.waLink && (
                <a href={site.waLink} target="_blank" rel="noopener"
                  className="salon-cta-btn" style={{ display: 'block', textAlign: 'center', marginTop: '20px' }}>
                  💬 Book via WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* BOOKING FORM */}
      <section id="booking" className="salon-booking">
        <BookingForm
          slug={site.slug}
          primaryColor={accent}
          heading="Book Your Appointment"
          subheading="Choose your service, pick a date & time — we'll confirm within the hour."
          services={displayServices.map(s => s.name)}
          timeSlots={['10:00 AM','11:00 AM','12:00 PM','1:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM','6:00 PM','7:00 PM']}
          paymentMode={site.bookingPaymentMode}
          advanceAmount={site.bookingAdvanceAmount}
        />
      </section>

      {/* FOOTER */}
      <footer className="salon-footer">
        <div className="salon-footer-inner">
          <span className="salon-footer-copy">
            © {new Date().getFullYear()} {site.businessName}. All rights reserved.
          </span>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
            {site.phone && (
              <a href={`tel:${site.phone}`} className="salon-footer-link">{site.phone}</a>
            )}
            {site.waLink && (
              <a href={site.waLink} target="_blank" rel="noopener" className="salon-footer-link">WhatsApp</a>
            )}
            <span className="salon-footer-copy" style={{ color: 'rgba(255,255,255,0.2)' }}>
              Powered by GrowthMark
            </span>
          </div>
        </div>
      </footer>

      {/* WhatsApp float */}
      {site.waLink && (
        <a href={site.waLink} target="_blank" rel="noopener" className="salon-wa" aria-label="WhatsApp">
          <svg viewBox="0 0 24 24"><path d={WA_PATH} /></svg>
        </a>
      )}
    </div>
  );
}
