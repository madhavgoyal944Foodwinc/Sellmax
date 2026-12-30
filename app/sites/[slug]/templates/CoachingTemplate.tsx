import LeadForm from '../LeadForm';
import BookingForm from '../BookingForm';
import VisitTracker from '../VisitTracker';
import type { SiteData } from '../types';
import { waProductLink } from './waUtils';
import { getT } from './translations';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

const DEMO_COURSES = [
  { name: 'JEE / NEET Crash Course',  badge: 'Most Popular', emoji: '🧪', duration: '6 months',  students: '450+', price: '₹18,000' },
  { name: 'Class 10 Board Booster',   badge: 'New Batch',    emoji: '📐', duration: '4 months',  students: '320+', price: '₹12,000' },
  { name: '1-on-1 Personalised',      badge: null,           emoji: '👨‍🏫', duration: 'Flexible', students: null,   price: '₹2,500/hr' },
  { name: 'Class 11-12 Science',      badge: null,           emoji: '⚗️', duration: '8 months',  students: '280+', price: '₹22,000' },
  { name: 'Foundation Batch (8-9)',    badge: null,           emoji: '📚', duration: '12 months', students: '200+', price: '₹14,000' },
  { name: 'Weekend Doubt Sessions',   badge: 'Affordable',   emoji: '📝', duration: 'Per session', students: null, price: '₹500/session' },
];

export default function CoachingTemplate({ site }: { site: SiteData }) {
  const tr = getT(site.language);
  const primary = '#1A1F6E'; // deep indigo
  const accent  = '#F5A623'; // amber
  const green   = '#16A34A';
  const cream   = '#FAFBFF';

  const displayCourses = site.products && site.products.length > 0
    ? site.products.slice(0, 6).map((p, i) => ({
        name:     p.name,
        badge:    null as string | null,
        emoji:    DEMO_COURSES[i % DEMO_COURSES.length].emoji,
        duration: '',
        students: null as string | null,
        price:    p.price ? `₹${Number(p.price).toLocaleString('en-IN')}` : '',
      }))
    : DEMO_COURSES;

  const hasTestimonials = site.testimonials && site.testimonials.length > 0;

  return (
    <div id="gm-coaching" style={{ fontFamily: "'Inter', sans-serif", background: cream, color: primary, minHeight: '100vh' }}>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap');
        #gm-coaching * { box-sizing: border-box; margin: 0; padding: 0; }
        #gm-coaching a { text-decoration: none; color: inherit; }
        #gm-coaching img { max-width: 100%; display: block; }
        .co-font { font-family: 'Poppins', sans-serif; }

        .co-nav { position: sticky; top: 0; z-index: 100; background: ${primary}; display: flex; align-items: center; justify-content: space-between; padding: 0 32px; height: 64px; }
        .co-logo { display: flex; align-items: center; gap: 10px; }
        .co-logo img { height: 34px; width: auto; }
        .co-logo-name { font-family: 'Poppins', sans-serif; font-size: 17px; font-weight: 700; color: #fff; }
        .co-nav-links { display: flex; gap: 28px; }
        .co-nav-links a { font-size: 13px; color: rgba(255,255,255,0.65); font-weight: 500; transition: color 0.2s; }
        .co-nav-links a:hover { color: #fff; }
        .co-nav-cta { background: ${accent}; color: ${primary}; padding: 10px 22px; border-radius: 50px; font-size: 13px; font-weight: 700; transition: background 0.2s, transform 0.1s; }
        .co-nav-cta:hover { background: #e6961a; transform: translateY(-1px); }

        .co-hero { background: ${primary}; padding: 72px 32px; overflow: hidden; position: relative; }
        .co-hero::after { content: ''; position: absolute; right: -60px; top: -60px; width: 400px; height: 400px; background: rgba(255,255,255,0.03); border-radius: 50%; }
        .co-hero-inner { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 64px; align-items: center; position: relative; z-index: 1; }
        .co-hero-eyebrow { display: inline-flex; align-items: center; gap: 8px; background: ${accent}22; border: 1px solid ${accent}44; color: ${accent}; font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; padding: 6px 14px; border-radius: 50px; margin-bottom: 20px; }
        .co-hero h1 { font-family: 'Poppins', sans-serif; font-size: 50px; font-weight: 800; line-height: 1.08; color: #fff; margin-bottom: 20px; }
        .co-hero h1 span { color: ${accent}; }
        .co-hero p { color: rgba(255,255,255,0.65); font-size: 15px; line-height: 1.7; margin-bottom: 32px; max-width: 400px; }
        .co-hero-btn { display: inline-flex; align-items: center; gap: 8px; background: ${accent}; color: ${primary}; padding: 15px 30px; border-radius: 50px; font-size: 14px; font-weight: 700; transition: background 0.2s, transform 0.1s; }
        .co-hero-btn:hover { background: #e6961a; transform: translateY(-1px); }
        .co-hero-btn.ghost { background: transparent; color: rgba(255,255,255,0.8); border: 1.5px solid rgba(255,255,255,0.3); margin-left: 12px; }
        .co-hero-btn.ghost:hover { border-color: #fff; color: #fff; }
        .co-results-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .co-result-card { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 20px; text-align: center; }
        .co-result-num { font-family: 'Poppins', sans-serif; font-size: 28px; font-weight: 800; color: ${accent}; }
        .co-result-label { font-size: 11px; color: rgba(255,255,255,0.5); margin-top: 4px; }

        .co-section { padding: 72px 32px; max-width: 1100px; margin: 0 auto; }
        .co-label { font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: ${accent}; margin-bottom: 10px; }
        .co-title { font-family: 'Poppins', sans-serif; font-size: 36px; font-weight: 800; color: ${primary}; margin-bottom: 8px; }
        .co-sub { font-size: 15px; color: #5A6075; line-height: 1.6; margin-bottom: 48px; max-width: 500px; }

        .co-courses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
        .co-course-card { background: #fff; border-radius: 20px; padding: 24px 20px; border: 1px solid #E8EBF5; transition: transform 0.2s, box-shadow 0.2s; }
        .co-course-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(26,31,110,0.08); }
        .co-course-emoji { font-size: 36px; margin-bottom: 14px; }
        .co-course-badge { display: inline-block; background: ${green}18; color: ${green}; font-size: 10px; font-weight: 700; letter-spacing: 1px; padding: 2px 8px; border-radius: 50px; margin-bottom: 10px; }
        .co-course-name { font-family: 'Poppins', sans-serif; font-size: 17px; font-weight: 700; color: ${primary}; margin-bottom: 8px; }
        .co-course-meta { display: flex; gap: 12px; margin-bottom: 14px; }
        .co-course-meta-item { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #7A80A0; }
        .co-course-price { font-size: 20px; font-weight: 800; color: ${primary}; font-family: 'Poppins', sans-serif; margin-bottom: 14px; }
        .co-course-cta { display: block; text-align: center; padding: 10px; background: ${primary}; color: #fff; font-size: 13px; font-weight: 600; border-radius: 12px; transition: background 0.2s; }
        .co-course-cta:hover { background: #2A2F8E; }

        .co-why { background: #F0F4FF; padding: 72px 32px; }
        .co-why-inner { max-width: 1100px; margin: 0 auto; }
        .co-why-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; }
        .co-why-card { background: #fff; border-radius: 20px; padding: 28px 22px; border: 1px solid #E8EBF5; }
        .co-why-emoji { font-size: 36px; margin-bottom: 14px; }
        .co-why-title { font-family: 'Poppins', sans-serif; font-size: 17px; font-weight: 700; color: ${primary}; margin-bottom: 6px; }
        .co-why-desc { font-size: 13px; color: #5A6075; line-height: 1.6; }

        .co-testi-wrap { background: ${primary}; padding: 72px 32px; }
        .co-testi-inner { max-width: 1100px; margin: 0 auto; }
        .co-testi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
        .co-testi-card { background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; padding: 28px; }
        .co-testi-stars { color: ${accent}; font-size: 14px; letter-spacing: 2px; margin-bottom: 14px; }
        .co-testi-text { font-size: 14px; color: rgba(255,255,255,0.65); line-height: 1.7; margin-bottom: 20px; font-style: italic; }
        .co-testi-name { font-family: 'Poppins', sans-serif; font-size: 14px; font-weight: 700; color: #fff; }
        .co-testi-desig { font-size: 12px; color: rgba(255,255,255,0.4); margin-top: 2px; }

        .co-contact-wrap { padding: 72px 32px; max-width: 700px; margin: 0 auto; text-align: center; }
        .co-footer { background: #0D0F2E; padding: 32px; }
        .co-footer-inner { max-width: 1100px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
        .co-footer-name { font-family: 'Poppins', sans-serif; font-size: 16px; font-weight: 700; color: #fff; }
        .co-footer-copy { font-size: 12px; color: rgba(255,255,255,0.3); }

        .co-wa { position: fixed; bottom: 24px; right: 24px; z-index: 999; width: 56px; height: 56px; background: #25D366; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 20px rgba(37,211,102,0.4); transition: transform 0.2s; }
        .co-wa:hover { transform: scale(1.1); }
        .co-wa svg { width: 28px; height: 28px; fill: #fff; }

        @media (max-width: 768px) {
          .co-hero-inner { grid-template-columns: 1fr; }
          .co-hero h1 { font-size: 36px; }
          .co-results-grid { grid-template-columns: 1fr 1fr; }
          .co-nav-links { display: none; }
        }
      `}</style>

      <VisitTracker slug={site.slug} />

      <nav className="co-nav">
        <div className="co-logo">
          {site.logoUrl && <img src={site.logoUrl} alt={site.businessName} />}
          <span className="co-logo-name co-font">{site.businessName}</span>
        </div>
        <div className="co-nav-links">
          <a href="#courses">Courses</a>
          <a href="#about">About</a>
          <a href="#testimonials">Results</a>
          <a href="#contact">Contact</a>
        </div>
        {site.waLink
          ? <a href={site.waLink} target="_blank" rel="noopener" className="co-nav-cta co-font">{tr.bookNow}</a>
          : <a href="#contact" className="co-nav-cta co-font">{tr.bookNow}</a>}
      </nav>

      <section className="co-hero">
        <div className="co-hero-inner">
          <div>
            <div className="co-hero-eyebrow co-font">📍 {site.city}, {site.state}</div>
            <h1>
              {site.tagline ?? (<>Your <span>IIT / NEET</span> journey starts here</>)}
            </h1>
            <p>{site.description ?? 'Expert coaching, small batches, and proven results. Join thousands of students who achieved their dreams with us.'}</p>
            <div>
              {site.waLink && <a href={site.waLink} target="_blank" rel="noopener" className="co-hero-btn co-font">📞 {tr.bookNow}</a>}
              <a href="#courses" className="co-hero-btn ghost co-font">{tr.ourCourses}</a>
            </div>
          </div>
          <div className="co-results-grid">
            {[
              { num: '1200+', label: 'Students Enrolled' },
              { num: '94%',   label: 'Pass Rate' },
              { num: '10+',   label: 'Years Teaching' },
              { num: '50+',   label: 'IIT / NEET Selections' },
            ].map(r => (
              <div key={r.num} className="co-result-card">
                <div className="co-result-num co-font">{r.num}</div>
                <div className="co-result-label">{r.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="courses" className="co-section">
        <div className="co-label">Courses & Batches</div>
        <div className="co-title co-font">Pick the right programme</div>
        <div className="co-sub">Fresh batches starting soon — limited seats. Book a free demo to see if we're the right fit for you.</div>
        <div className="co-courses-grid">
          {displayCourses.map((c, i) => (
            <div key={i} className="co-course-card">
              <div className="co-course-emoji">{c.emoji}</div>
              {c.badge && <div className="co-course-badge co-font">{c.badge}</div>}
              <div className="co-course-name co-font">{c.name}</div>
              <div className="co-course-meta">
                {c.duration && <span className="co-course-meta-item">📅 {c.duration}</span>}
                {c.students && <span className="co-course-meta-item">👥 {c.students} enrolled</span>}
              </div>
              {c.price && <div className="co-course-price co-font">{c.price}</div>}
              {site.waLink && (
                <a href={waProductLink(site.waLink, c.name, c.price, 'book') ?? site.waLink} target="_blank" rel="noopener" className="co-course-cta co-font">
                  {tr.bookNow}
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="co-why">
        <div className="co-why-inner">
          <div className="co-label">Why Choose Us</div>
          <div className="co-title co-font" style={{ marginBottom: '8px' }}>Teaching that gets results</div>
          <div className="co-sub">We don't just teach — we build confidence, discipline and exam temperament.</div>
          <div className="co-why-grid">
            {[
              { emoji: '📉', title: 'Small Batches',       desc: 'Max 25 students per batch so every child gets personal attention' },
              { emoji: '🧠', title: 'Concept-First',       desc: 'We build deep understanding, not rote learning — exam-ready thinking' },
              { emoji: '📋', title: 'Weekly Tests',        desc: 'Regular assessments track progress and identify weak areas fast' },
              { emoji: '🏆', title: 'Proven Track Record', desc: 'Consistently high selection rates in JEE, NEET, Board and competitive exams' },
            ].map((w, i) => (
              <div key={i} className="co-why-card">
                <div className="co-why-emoji">{w.emoji}</div>
                <div className="co-why-title co-font">{w.title}</div>
                <div className="co-why-desc">{w.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {hasTestimonials && (
        <section id="testimonials" className="co-testi-wrap">
          <div className="co-testi-inner">
            <div className="co-label" style={{ color: `${accent}` }}>Student Results</div>
            <div className="co-title co-font" style={{ color: '#fff', marginBottom: '8px' }}>Real students, real results</div>
            <div className="co-sub" style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '40px' }}>Nothing speaks louder than the success of our students.</div>
            <div className="co-testi-grid">
              {site.testimonials.map((t, i) => (
                <div key={i} className="co-testi-card">
                  <div className="co-testi-stars">{'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}</div>
                  <p className="co-testi-text">"{t.text}"</p>
                  <div className="co-testi-name co-font">{t.name}</div>
                  {t.designation && <div className="co-testi-desig">{t.designation}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="contact" className="co-contact-wrap">
        <BookingForm
          slug={site.slug}
          primaryColor={primary}
          heading="Book a Free Demo Class"
          subheading="No commitment. Come see how we teach — then decide."
          services={displayCourses.map(c => c.name)}
          timeSlots={['Morning Batch (9–11 AM)','Afternoon Batch (12–2 PM)','Evening Batch (5–7 PM)','Weekend Batch (Sat/Sun)']}
          paymentMode={site.bookingPaymentMode}
          advanceAmount={site.bookingAdvanceAmount}
        />
      </section>

      <footer className="co-footer">
        <div className="co-footer-inner">
          <span className="co-footer-name co-font">{site.businessName}</span>
          <span className="co-footer-copy">© {new Date().getFullYear()} {site.businessName} · Powered by GrowthMark</span>
        </div>
      </footer>

      {site.waLink && (
        <a href={site.waLink} target="_blank" rel="noopener" className="co-wa" aria-label="WhatsApp">
          <svg viewBox="0 0 24 24"><path d={WA_PATH} /></svg>
        </a>
      )}
    </div>
  );
}
