import LeadForm from '../LeadForm';
import BookingForm from '../BookingForm';
import VisitTracker from '../VisitTracker';
import type { SiteData } from '../types';
import { waProductLink } from './waUtils';
import { getT } from './translations';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

const DAYS_ORDER = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

const DEMO_SERVICES = [
  { name: 'General Consultation',  emoji: '🩺', desc: 'Diagnosis, prescription & follow-up for all general ailments' },
  { name: 'Preventive Health Checkup', emoji: '🏥', desc: 'Annual health screening packages for adults & seniors' },
  { name: 'Paediatrics',           emoji: '👶', desc: 'Specialised care for children from newborn to 18 years' },
  { name: 'Gynaecology',           emoji: '🌸', desc: 'Women health consultations, prenatal and postnatal care' },
  { name: 'Diagnostic Lab',        emoji: '🧪', desc: 'Blood tests, urine analysis and health panel reports' },
  { name: 'Physiotherapy',         emoji: '🦴', desc: 'Rehabilitation for pain, injury, sports and orthopaedic conditions' },
];

export default function ClinicTemplate({ site }: { site: SiteData }) {
  const tr = getT(site.language);
  const primary = '#0D6B6E'; // teal
  const accent  = '#E8F7F7'; // light teal bg
  const dark    = '#0A2224';
  const cream   = '#F7FFFE';

  const displayServices = site.products && site.products.length > 0
    ? site.products.slice(0, 6).map((p, i) => ({
        name: p.name,
        emoji: DEMO_SERVICES[i % DEMO_SERVICES.length].emoji,
        desc: p.description ?? '',
      }))
    : DEMO_SERVICES;

  const hasHours = !!(site.businessHours && Object.keys(site.businessHours).length > 0);
  const hasTestimonials = site.testimonials && site.testimonials.length > 0;

  return (
    <div id="gm-clinic" style={{ fontFamily: "'Inter', sans-serif", background: cream, color: dark, minHeight: '100vh' }}>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap');
        #gm-clinic * { box-sizing: border-box; margin: 0; padding: 0; }
        #gm-clinic a { text-decoration: none; color: inherit; }
        #gm-clinic img { max-width: 100%; display: block; }
        .cl-font { font-family: 'Nunito', sans-serif; }

        .cl-nav { position: sticky; top: 0; z-index: 100; background: #fff; border-bottom: 1px solid #E0F2F1; display: flex; align-items: center; justify-content: space-between; padding: 0 32px; height: 64px; }
        .cl-logo { display: flex; align-items: center; gap: 10px; }
        .cl-logo-mark { width: 36px; height: 36px; background: ${primary}; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: #fff; font-weight: 800; }
        .cl-logo img { height: 34px; width: auto; }
        .cl-logo-name { font-family: 'Nunito', sans-serif; font-size: 17px; font-weight: 800; color: ${dark}; }
        .cl-nav-links { display: flex; gap: 28px; }
        .cl-nav-links a { font-size: 13px; color: #5A7072; font-weight: 600; transition: color 0.2s; }
        .cl-nav-links a:hover { color: ${primary}; }
        .cl-nav-cta { background: ${primary}; color: #fff; padding: 10px 22px; border-radius: 50px; font-size: 13px; font-weight: 700; transition: background 0.2s, transform 0.1s; }
        .cl-nav-cta:hover { background: #0A5558; transform: translateY(-1px); }

        .cl-hero { background: linear-gradient(135deg, #E8F7F7 0%, #CCEDEE 100%); padding: 72px 32px; }
        .cl-hero-inner { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 64px; align-items: center; }
        .cl-hero-badge { display: inline-flex; align-items: center; gap: 8px; background: ${primary}18; border: 1px solid ${primary}33; color: ${primary}; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; padding: 6px 14px; border-radius: 50px; margin-bottom: 20px; }
        .cl-hero h1 { font-family: 'Nunito', sans-serif; font-size: 48px; font-weight: 800; line-height: 1.1; color: ${dark}; margin-bottom: 20px; }
        .cl-hero h1 span { color: ${primary}; }
        .cl-hero p { color: #4A6065; font-size: 15px; line-height: 1.7; margin-bottom: 32px; max-width: 400px; }
        .cl-hero-btn { display: inline-flex; align-items: center; gap: 8px; background: ${primary}; color: #fff; padding: 15px 30px; border-radius: 50px; font-size: 14px; font-weight: 700; transition: background 0.2s, transform 0.1s; }
        .cl-hero-btn:hover { background: #0A5558; transform: translateY(-1px); }
        .cl-hero-btn.ghost { background: transparent; color: ${dark}; border: 1.5px solid ${dark}33; margin-left: 12px; }
        .cl-hero-btn.ghost:hover { border-color: ${primary}; color: ${primary}; }
        .cl-hero-trust { display: flex; gap: 24px; margin-top: 40px; flex-wrap: wrap; }
        .cl-trust-item { display: flex; align-items: center; gap: 8px; }
        .cl-trust-icon { width: 32px; height: 32px; background: ${primary}18; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 16px; }
        .cl-trust-label { font-size: 12px; font-weight: 700; color: ${dark}; }
        .cl-hero-card { background: #fff; border-radius: 24px; padding: 32px; box-shadow: 0 4px 32px rgba(13,107,110,0.12); }
        .cl-hero-card-title { font-family: 'Nunito', sans-serif; font-size: 20px; font-weight: 800; color: ${dark}; margin-bottom: 20px; }
        .cl-hero-card-items { display: flex; flex-direction: column; gap: 12px; }
        .cl-hero-card-item { display: flex; align-items: center; gap: 10px; }
        .cl-hero-card-dot { width: 8px; height: 8px; background: ${primary}; border-radius: 50%; flex-shrink: 0; }
        .cl-hero-card-text { font-size: 14px; color: #4A6065; font-weight: 600; }

        .cl-section { padding: 72px 32px; max-width: 1100px; margin: 0 auto; }
        .cl-label { font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: ${primary}; margin-bottom: 10px; }
        .cl-title { font-family: 'Nunito', sans-serif; font-size: 36px; font-weight: 800; color: ${dark}; margin-bottom: 8px; }
        .cl-sub { font-size: 15px; color: #5A7072; line-height: 1.6; margin-bottom: 48px; max-width: 500px; }

        .cl-services-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; }
        .cl-service-card { background: #fff; border-radius: 20px; padding: 24px 20px; border: 1px solid #E0F2F1; transition: transform 0.2s, box-shadow 0.2s; }
        .cl-service-card:hover { transform: translateY(-4px); box-shadow: 0 10px 28px rgba(13,107,110,0.1); }
        .cl-service-emoji { font-size: 36px; margin-bottom: 14px; }
        .cl-service-name { font-family: 'Nunito', sans-serif; font-size: 17px; font-weight: 800; color: ${dark}; margin-bottom: 6px; }
        .cl-service-desc { font-size: 13px; color: #5A7072; line-height: 1.5; }

        .cl-info { background: ${accent}; padding: 72px 32px; }
        .cl-info-inner { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: start; }
        .cl-hours-title { font-family: 'Nunito', sans-serif; font-size: 26px; font-weight: 800; color: ${dark}; margin-bottom: 20px; }
        .cl-hours-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid ${primary}22; font-size: 14px; }
        .cl-hours-day { color: #4A6065; font-weight: 600; }
        .cl-hours-time { color: ${dark}; font-weight: 700; }
        .cl-hours-time.closed { color: #9ABABC; font-weight: 600; }
        .cl-contact-card { background: ${primary}; border-radius: 20px; padding: 32px; }
        .cl-contact-title { font-family: 'Nunito', sans-serif; font-size: 24px; font-weight: 800; color: #fff; margin-bottom: 20px; }
        .cl-contact-row { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 14px; }
        .cl-contact-icon { width: 36px; height: 36px; background: rgba(255,255,255,0.15); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
        .cl-contact-text { font-size: 13px; color: rgba(255,255,255,0.65); line-height: 1.5; }
        .cl-contact-text strong { color: #fff; display: block; font-size: 14px; }

        .cl-testi-wrap { padding: 72px 32px; background: ${dark}; }
        .cl-testi-inner { max-width: 1100px; margin: 0 auto; }
        .cl-testi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
        .cl-testi-card { background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 28px; }
        .cl-testi-stars { color: #FFD700; font-size: 14px; letter-spacing: 2px; margin-bottom: 14px; }
        .cl-testi-text { font-size: 14px; color: rgba(255,255,255,0.65); line-height: 1.7; margin-bottom: 20px; font-style: italic; }
        .cl-testi-name { font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 800; color: #fff; }

        .cl-booking { padding: 72px 32px; max-width: 700px; margin: 0 auto; text-align: center; }

        .cl-footer { background: #040E0F; padding: 32px; }
        .cl-footer-inner { max-width: 1100px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
        .cl-footer-name { font-family: 'Nunito', sans-serif; font-size: 16px; font-weight: 800; color: #fff; }
        .cl-footer-copy { font-size: 12px; color: rgba(255,255,255,0.3); }

        .cl-wa { position: fixed; bottom: 24px; right: 24px; z-index: 999; width: 56px; height: 56px; background: #25D366; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 20px rgba(37,211,102,0.4); transition: transform 0.2s; }
        .cl-wa:hover { transform: scale(1.1); }
        .cl-wa svg { width: 28px; height: 28px; fill: #fff; }

        @media (max-width: 768px) {
          .cl-hero-inner { grid-template-columns: 1fr; }
          .cl-hero h1 { font-size: 36px; }
          .cl-hero-card { display: none; }
          .cl-nav-links { display: none; }
          .cl-info-inner { grid-template-columns: 1fr; }
        }
      `}</style>

      <VisitTracker slug={site.slug} />

      <nav className="cl-nav">
        <div className="cl-logo">
          {site.logoUrl
            ? <img src={site.logoUrl} alt={site.businessName} />
            : <div className="cl-logo-mark">+</div>}
          <span className="cl-logo-name cl-font">{site.businessName}</span>
        </div>
        <div className="cl-nav-links">
          <a href="#services">Services</a>
          <a href="#hours">Timings</a>
          <a href="#testimonials">Patients</a>
          <a href="#booking">Book</a>
        </div>
        {site.waLink
          ? <a href={site.waLink} target="_blank" rel="noopener" className="cl-nav-cta cl-font">{tr.bookAppointment}</a>
          : <a href="#booking" className="cl-nav-cta cl-font">{tr.bookAppointment}</a>}
      </nav>

      <section className="cl-hero">
        <div className="cl-hero-inner">
          <div>
            <div className="cl-hero-badge cl-font">🏥 {site.city}, {site.state}</div>
            <h1>
              {site.tagline ?? (<>Your health,<br /><span>our priority</span></>)}
            </h1>
            <p>{site.description ?? 'Compassionate, expert healthcare for the whole family. Trusted by hundreds of patients in the community.'}</p>
            <div>
              {site.waLink && <a href={site.waLink} target="_blank" rel="noopener" className="cl-hero-btn cl-font">📅 {tr.bookAppointment}</a>}
              <a href="#services" className="cl-hero-btn ghost cl-font">{tr.ourServices}</a>
            </div>
            <div className="cl-hero-trust">
              {[
                { icon: '🏆', label: 'NABH Accredited' },
                { icon: '👩‍⚕️', label: 'Qualified Doctors' },
                { icon: '🧪', label: 'In-house Lab' },
              ].map(t => (
                <div key={t.label} className="cl-trust-item">
                  <div className="cl-trust-icon">{t.icon}</div>
                  <span className="cl-trust-label cl-font">{t.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="cl-hero-card">
            <div className="cl-hero-card-title cl-font">Why patients choose us</div>
            <div className="cl-hero-card-items">
              {[
                'Same-day appointments available',
                'No long waiting queues',
                'Experienced specialist doctors',
                'Modern diagnostic equipment',
                'Transparent pricing — no hidden charges',
              ].map(item => (
                <div key={item} className="cl-hero-card-item">
                  <div className="cl-hero-card-dot" />
                  <span className="cl-hero-card-text cl-font">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="cl-section">
        <div className="cl-label">Our Specialities</div>
        <div className="cl-title cl-font">Comprehensive healthcare services</div>
        <div className="cl-sub">From everyday illness to specialised treatment — we're equipped to care for the whole family.</div>
        <div className="cl-services-grid">
          {displayServices.map((s, i) => (
            <div key={i} className="cl-service-card">
              <div className="cl-service-emoji">{s.emoji}</div>
              <div className="cl-service-name cl-font">{s.name}</div>
              <div className="cl-service-desc">{s.desc}</div>
              {site.waLink && (
                <a href={waProductLink(site.waLink, s.name, null, 'book') ?? site.waLink}
                  target="_blank" rel="noopener"
                  style={{ display: 'inline-block', marginTop: '12px', fontSize: '12px', fontWeight: '700', color: '#0D6B6E', textDecoration: 'none' }}
                  className="cl-font">
                  📅 {tr.bookAppointment} →
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      <section id="hours" className="cl-info">
        <div className="cl-info-inner">
          <div>
            <div className="cl-hours-title cl-font">Clinic Timings</div>
            {hasHours ? (
              DAYS_ORDER.map(day => {
                const h = site.businessHours![day];
                if (!h) return null;
                return (
                  <div key={day} className="cl-hours-row">
                    <span className="cl-hours-day cl-font">{day}</span>
                    <span className={`cl-hours-time cl-font ${h.closed ? 'closed' : ''}`}>
                      {h.closed ? 'Closed' : `${h.open} – ${h.close}`}
                    </span>
                  </div>
                );
              })
            ) : (
              [
                ['Monday – Saturday', '8:00 AM – 1:00 PM & 5:00 PM – 9:00 PM'],
                ['Sunday', '9:00 AM – 1:00 PM'],
              ].map(([d, t]) => (
                <div key={d} className="cl-hours-row">
                  <span className="cl-hours-day cl-font">{d}</span>
                  <span className="cl-hours-time cl-font">{t}</span>
                </div>
              ))
            )}
          </div>
          <div className="cl-contact-card">
            <div className="cl-contact-title cl-font">{tr.contactUs}</div>
            {site.address && (
              <div className="cl-contact-row">
                <div className="cl-contact-icon">📍</div>
                <div className="cl-contact-text cl-font">
                  <strong>Address</strong>
                  {site.address}
                </div>
              </div>
            )}
            <div className="cl-contact-row">
              <div className="cl-contact-icon">📞</div>
              <div className="cl-contact-text cl-font">
                <strong>Call / WhatsApp</strong>
                {site.phone}
              </div>
            </div>
            {site.email && (
              <div className="cl-contact-row">
                <div className="cl-contact-icon">✉️</div>
                <div className="cl-contact-text cl-font">
                  <strong>Email</strong>
                  {site.email}
                </div>
              </div>
            )}
            {site.waLink && (
              <a href={site.waLink} target="_blank" rel="noopener"
                style={{ display: 'block', textAlign: 'center', marginTop: '20px', background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '12px', borderRadius: '12px', fontSize: '13px', fontWeight: '700' }}
                className="cl-font">
                💬 Book on WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>

      {hasTestimonials && (
        <section id="testimonials" className="cl-testi-wrap">
          <div className="cl-testi-inner">
            <div className="cl-label" style={{ color: '#4DD0D4' }}>Patient Stories</div>
            <div className="cl-title cl-font" style={{ color: '#fff', marginBottom: '8px' }}>What our patients say</div>
            <div className="cl-sub" style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '40px' }}>The health and trust of our patients is our greatest achievement.</div>
            <div className="cl-testi-grid">
              {site.testimonials.map((t, i) => (
                <div key={i} className="cl-testi-card">
                  <div className="cl-testi-stars">{'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}</div>
                  <p className="cl-testi-text">"{t.text}"</p>
                  <div className="cl-testi-name cl-font">{t.name}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="booking" className="cl-booking">
        <BookingForm
          slug={site.slug}
          primaryColor={primary}
          heading="Book an Appointment"
          subheading="Our front-desk team will confirm your slot within the hour."
          services={displayServices.map(s => s.name)}
          timeSlots={['9:00 AM','10:00 AM','11:00 AM','12:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM']}
          paymentMode={site.bookingPaymentMode}
          advanceAmount={site.bookingAdvanceAmount}
        />
      </section>

      <footer className="cl-footer">
        <div className="cl-footer-inner">
          <span className="cl-footer-name cl-font">{site.businessName}</span>
          <span className="cl-footer-copy">© {new Date().getFullYear()} {site.businessName} · Powered by GrowthMark</span>
        </div>
      </footer>

      {site.waLink && (
        <a href={site.waLink} target="_blank" rel="noopener" className="cl-wa" aria-label="WhatsApp">
          <svg viewBox="0 0 24 24"><path d={WA_PATH} /></svg>
        </a>
      )}
    </div>
  );
}
