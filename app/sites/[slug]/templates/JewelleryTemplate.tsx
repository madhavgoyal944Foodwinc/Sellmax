import LeadForm from '../LeadForm';
import VisitTracker from '../VisitTracker';
import type { SiteData } from '../types';
import { waProductLink } from './waUtils';
import { getT } from './translations';
import AddToCartButton from '../AddToCartButton';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

const DEMO_PRODUCTS = [
  { name: 'Kundan Bridal Set',         price: '₹24,999', tag: 'Bestseller', emoji: '💍' },
  { name: 'Gold Mangalsutra',           price: '₹18,500', tag: 'Premium',    emoji: '📿' },
  { name: 'Diamond Solitaire Ring',     price: '₹32,000', tag: null,         emoji: '💎' },
  { name: 'Temple Jewellery Necklace',  price: '₹8,999',  tag: 'Popular',    emoji: '🪙' },
  { name: 'Polki Earrings',             price: '₹5,499',  tag: 'New',        emoji: '✨' },
  { name: 'Gold Chain (22KT)',          price: '₹14,200', tag: null,         emoji: '🔗' },
  { name: 'Meenakari Bangles (Set 6)',  price: '₹3,299',  tag: 'Trending',   emoji: '🔮' },
  { name: 'Silver Payal (Anklet Pair)', price: '₹1,899',  tag: null,         emoji: '🌙' },
];

const COLLECTIONS = [
  { name: 'Gold Collection',    emoji: '🌟', desc: '22KT & 18KT gold necklaces, rings, bangles & sets' },
  { name: 'Diamond Jewellery',  emoji: '💎', desc: 'Certified diamonds in solitaires, earrings & sets' },
  { name: 'Bridal Jewellery',   emoji: '👰', desc: 'Complete bridal sets — kundan, polki, temple & more' },
  { name: 'Silver & Casual',    emoji: '🌸', desc: 'Lightweight everyday silver & oxidised jewellery' },
];

export default function JewelleryTemplate({ site }: { site: SiteData }) {
  const tr = getT(site.language);
  const primary  = '#1A1208';    // near-black
  const gold     = '#C9A227';    // rich gold
  const goldLight= '#F0D88A';    // light gold
  const cream    = '#FDFBF5';

  const isReal = site.products && site.products.length > 0;
  const displayProducts = isReal
    ? site.products.slice(0, 8).map((p, i) => ({
        id:       p.id,
        name:     p.name,
        price:    p.price ? `₹${Number(p.price).toLocaleString('en-IN')}` : '',
        priceRaw: p.price ? Number(p.price) * 100 : 0,
        tag:      null as string | null,
        emoji:    DEMO_PRODUCTS[i % DEMO_PRODUCTS.length].emoji,
        imageUrl: p.imageUrl,
        desc:     p.description ?? '',
      }))
    : DEMO_PRODUCTS.map((p, i) => ({ id: `demo-${i}`, ...p, priceRaw: 0, imageUrl: null, desc: '' }));

  const hasTestimonials = site.testimonials && site.testimonials.length > 0;

  return (
    <div id="gm-jewel" style={{ fontFamily: "'Lato', 'Helvetica Neue', sans-serif", background: cream, color: primary, minHeight: '100vh' }}>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Lato:wght@300;400;700&display=swap');
        #gm-jewel * { box-sizing: border-box; margin: 0; padding: 0; }
        #gm-jewel a { text-decoration: none; color: inherit; }
        #gm-jewel img { max-width: 100%; display: block; }
        .j-serif { font-family: 'Cinzel', 'Trajan Pro', serif; }

        /* Nav */
        .j-nav {
          position: sticky; top: 0; z-index: 100;
          background: ${primary}; display: flex; align-items: center; justify-content: space-between;
          padding: 0 32px; height: 68px; gap: 16px;
        }
        .j-logo { display: flex; align-items: center; gap: 12px; }
        .j-logo img { height: 38px; width: auto; }
        .j-logo-name { font-family: 'Cinzel', serif; font-size: 18px; font-weight: 600; color: ${goldLight}; letter-spacing: 2px; }
        .j-nav-links { display: flex; gap: 32px; }
        .j-nav-links a { font-size: 12px; font-weight: 400; color: rgba(255,255,255,0.65); letter-spacing: 1px; text-transform: uppercase; transition: color 0.2s; }
        .j-nav-links a:hover { color: ${goldLight}; }
        .j-nav-cta {
          background: ${gold}; color: ${primary}; padding: 10px 24px; border-radius: 2px;
          font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase;
          transition: background 0.2s, transform 0.1s;
        }
        .j-nav-cta:hover { background: ${goldLight}; transform: translateY(-1px); }

        /* Hero */
        .j-hero {
          background: ${primary}; min-height: 90vh;
          display: flex; align-items: center; position: relative; overflow: hidden;
        }
        .j-hero-pattern {
          position: absolute; inset: 0; opacity: 0.04;
          background-image: repeating-linear-gradient(45deg, ${gold} 0, ${gold} 1px, transparent 0, transparent 50%);
          background-size: 20px 20px;
        }
        .j-hero-inner {
          position: relative; z-index: 2; padding: 60px 32px;
          max-width: 1100px; margin: 0 auto; width: 100%;
          display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 64px; align-items: center;
        }
        .j-eyebrow {
          display: inline-block; font-size: 10px; font-weight: 600; letter-spacing: 3px; text-transform: uppercase;
          color: ${gold}; border-top: 1px solid ${gold}44; border-bottom: 1px solid ${gold}44;
          padding: 6px 0; margin-bottom: 24px;
        }
        .j-hero h1 { font-family: 'Cinzel', serif; font-size: 54px; font-weight: 700; line-height: 1.12; color: #fff; margin-bottom: 20px; letter-spacing: 1px; }
        .j-hero h1 span { display: block; color: ${gold}; }
        .j-hero p { color: rgba(255,255,255,0.55); font-size: 15px; font-weight: 300; line-height: 1.8; margin-bottom: 36px; max-width: 400px; }
        .j-hero-btn {
          display: inline-flex; align-items: center; gap: 10px;
          background: ${gold}; color: ${primary}; padding: 16px 32px; border-radius: 2px;
          font-size: 12px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase;
          transition: background 0.2s, transform 0.1s;
        }
        .j-hero-btn:hover { background: ${goldLight}; transform: translateY(-1px); }
        .j-hero-btn.ghost { background: transparent; color: rgba(255,255,255,0.7); border: 1px solid rgba(255,255,255,0.2); margin-left: 12px; }
        .j-hero-btn.ghost:hover { border-color: ${gold}; color: ${gold}; }
        .j-trust-row { display: flex; gap: 32px; margin-top: 44px; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 32px; }
        .j-trust-num { font-family: 'Cinzel', serif; font-size: 28px; font-weight: 700; color: ${gold}; }
        .j-trust-label { font-size: 11px; color: rgba(255,255,255,0.4); letter-spacing: 0.5px; margin-top: 2px; }
        .j-hero-mosaic { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: auto auto; gap: 10px; }
        .j-hero-tile { background: rgba(255,255,255,0.05); border: 1px solid ${gold}22; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 56px; }
        .j-hero-tile:first-child { grid-column: 1 / -1; padding: 36px 20px; }
        .j-hero-tile:not(:first-child) { padding: 24px; }

        /* Gold divider */
        .j-divider { text-align: center; padding: 24px; }
        .j-divider-line { display: flex; align-items: center; gap: 16px; max-width: 400px; margin: 0 auto; }
        .j-divider-line::before, .j-divider-line::after { content: ''; flex: 1; height: 1px; background: ${gold}44; }
        .j-divider-gem { font-size: 18px; color: ${gold}; }

        /* Collections */
        .j-collections { padding: 72px 32px; max-width: 1100px; margin: 0 auto; }
        .j-label { font-family: 'Cinzel', serif; font-size: 10px; letter-spacing: 3px; text-transform: uppercase; color: ${gold}; margin-bottom: 12px; }
        .j-title { font-family: 'Cinzel', serif; font-size: 38px; font-weight: 700; color: ${primary}; margin-bottom: 8px; letter-spacing: 1px; }
        .j-sub { font-size: 15px; color: #7A6B4A; font-weight: 300; line-height: 1.6; margin-bottom: 48px; }
        .j-collection-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
        .j-collection-card {
          background: #fff; border: 1px solid #EDE5CC; border-radius: 8px; padding: 28px 24px;
          display: flex; gap: 18px; align-items: flex-start; transition: box-shadow 0.2s, border-color 0.2s;
        }
        .j-collection-card:hover { box-shadow: 0 8px 24px rgba(201,162,39,0.12); border-color: ${gold}44; }
        .j-collection-emoji { font-size: 32px; flex-shrink: 0; }
        .j-collection-name { font-family: 'Cinzel', serif; font-size: 16px; font-weight: 600; color: ${primary}; margin-bottom: 6px; }
        .j-collection-desc { font-size: 13px; color: #8A7855; line-height: 1.5; }

        /* Products */
        .j-products { background: #FAF5E8; padding: 72px 32px; }
        .j-products-inner { max-width: 1100px; margin: 0 auto; }
        .j-products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; }
        .j-product-card { background: #fff; border-radius: 8px; overflow: hidden; border: 1px solid #EDE5CC; transition: transform 0.2s, box-shadow 0.2s; }
        .j-product-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(201,162,39,0.14); }
        .j-product-img { aspect-ratio: 1; background: linear-gradient(135deg, #F5EDCC, #EDE5CC); display: flex; align-items: center; justify-content: center; font-size: 56px; position: relative; overflow: hidden; }
        .j-product-img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .j-product-tag { position: absolute; top: 10px; left: 10px; background: ${primary}; color: ${gold}; font-size: 9px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; padding: 3px 8px; border-radius: 2px; }
        .j-product-info { padding: 14px 16px 18px; }
        .j-product-name { font-family: 'Cinzel', serif; font-size: 13px; font-weight: 600; color: ${primary}; margin-bottom: 6px; letter-spacing: 0.5px; }
        .j-product-price { font-size: 17px; font-weight: 700; color: ${gold}; }
        .j-product-cta { display: block; text-align: center; margin-top: 10px; padding: 8px; border: 1px solid ${gold}44; color: #7A6B4A; font-size: 11px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; border-radius: 2px; transition: all 0.2s; }
        .j-product-cta:hover { background: ${gold}11; border-color: ${gold}; color: ${primary}; }

        /* Services */
        .j-services { padding: 72px 32px; max-width: 1100px; margin: 0 auto; }
        .j-services-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
        .j-service-item { text-align: center; padding: 28px 16px; }
        .j-service-emoji { font-size: 40px; margin-bottom: 16px; }
        .j-service-name { font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600; color: ${primary}; margin-bottom: 8px; letter-spacing: 0.5px; }
        .j-service-desc { font-size: 12px; color: #8A7855; line-height: 1.6; }

        /* Testimonials */
        .j-testimonials { background: ${primary}; padding: 72px 32px; }
        .j-testimonials-inner { max-width: 1100px; margin: 0 auto; }
        .j-testi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
        .j-testi-card { background: rgba(255,255,255,0.05); border: 1px solid ${gold}22; border-radius: 8px; padding: 28px; }
        .j-testi-stars { color: ${gold}; font-size: 14px; letter-spacing: 2px; margin-bottom: 14px; }
        .j-testi-text { font-size: 14px; color: rgba(255,255,255,0.65); line-height: 1.7; margin-bottom: 20px; font-style: italic; }
        .j-testi-name { font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600; color: ${goldLight}; letter-spacing: 0.5px; }

        /* Contact */
        .j-contact { padding: 72px 32px; max-width: 700px; margin: 0 auto; text-align: center; }

        /* Footer */
        .j-footer { background: #0A0806; padding: 48px 32px 24px; }
        .j-footer-inner { max-width: 1100px; margin: 0 auto; }
        .j-footer-logo { font-family: 'Cinzel', serif; font-size: 20px; color: ${gold}; letter-spacing: 2px; margin-bottom: 8px; }
        .j-footer-tagline { font-size: 12px; color: rgba(255,255,255,0.3); margin-bottom: 24px; }
        .j-footer-bottom { border-top: 1px solid rgba(255,255,255,0.06); padding-top: 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
        .j-footer-copy { font-size: 11px; color: rgba(255,255,255,0.25); }

        /* WhatsApp float */
        .j-wa { position: fixed; bottom: 24px; right: 24px; z-index: 999; width: 56px; height: 56px; background: #25D366; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 20px rgba(37,211,102,0.4); transition: transform 0.2s; }
        .j-wa:hover { transform: scale(1.1); }
        .j-wa svg { width: 28px; height: 28px; fill: #fff; }

        @media (max-width: 768px) {
          .j-hero-inner { grid-template-columns: 1fr; }
          .j-hero h1 { font-size: 36px; }
          .j-hero-mosaic { display: none; }
          .j-nav-links { display: none; }
          .j-collection-grid { grid-template-columns: 1fr; }
          .j-services-grid { grid-template-columns: 1fr 1fr; }
        }
      `}</style>

      <VisitTracker slug={site.slug} />

      {/* NAV */}
      <nav className="j-nav">
        <div className="j-logo">
          {site.logoUrl && <img src={site.logoUrl} alt={site.businessName} />}
          <span className="j-logo-name j-serif">{site.businessName}</span>
        </div>
        <div className="j-nav-links">
          <a href="#collections">Collections</a>
          <a href="#products">Shop</a>
          <a href="#testimonials">About</a>
          <a href="#contact">Contact</a>
        </div>
        {site.waLink ? (
          <a href={site.waLink} target="_blank" rel="noopener" className="j-nav-cta j-serif">
            {tr.enquire}
          </a>
        ) : (
          <a href="#contact" className="j-nav-cta j-serif">{tr.enquire}</a>
        )}
      </nav>

      {/* HERO */}
      <section className="j-hero">
        <div className="j-hero-pattern" />
        <div className="j-hero-inner">
          <div>
            <div className="j-eyebrow j-serif">{site.city} · Est. in India</div>
            <h1>
              {site.tagline
                ? site.tagline
                : (<>{site.businessName}<span>Jewellers</span></>)
              }
            </h1>
            <p>{site.description ?? 'Handcrafted gold, diamond and silver jewellery for every precious moment in your life.'}</p>
            <div>
              {site.waLink && (
                <a href={site.waLink} target="_blank" rel="noopener" className="j-hero-btn j-serif">
                  💬 {tr.whatsappUs}
                </a>
              )}
              <a href="#products" className="j-hero-btn ghost j-serif">{tr.viewAll}</a>
            </div>
            <div className="j-trust-row">
              {[
                { num: '25+', label: 'Years of Craftsmanship' },
                { num: 'BIS', label: 'Hallmarked Gold' },
                { num: 'IGI', label: 'Certified Diamonds' },
              ].map(item => (
                <div key={item.num}>
                  <div className="j-trust-num j-serif">{item.num}</div>
                  <div className="j-trust-label">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="j-hero-mosaic">
            <div className="j-hero-tile">💍</div>
            <div className="j-hero-tile">📿</div>
            <div className="j-hero-tile">🔗</div>
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="j-divider">
        <div className="j-divider-line">
          <span className="j-divider-gem">◆</span>
        </div>
      </div>

      {/* Collections */}
      <section id="collections" className="j-collections">
        <div className="j-label j-serif">Our Collections</div>
        <div className="j-title j-serif">Curated for every occasion</div>
        <div className="j-sub">From everyday pieces to bridal exclusives — discover jewellery crafted with passion.</div>
        <div className="j-collection-grid">
          {COLLECTIONS.map((c, i) => (
            <div key={i} className="j-collection-card">
              <div className="j-collection-emoji">{c.emoji}</div>
              <div>
                <div className="j-collection-name j-serif">{c.name}</div>
                <div className="j-collection-desc">{c.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Products */}
      <section id="products" className="j-products">
        <div className="j-products-inner">
          <div className="j-label j-serif">Featured Pieces</div>
          <div className="j-title j-serif" style={{ marginBottom: '8px' }}>Bestselling jewellery</div>
          <div className="j-sub">Most loved pieces from our collection.</div>
          <div className="j-products-grid">
            {displayProducts.map((p, i) => (
              <div key={i} className="j-product-card">
                <div className="j-product-img">
                  {p.imageUrl ? <img src={p.imageUrl} alt={p.name} /> : p.emoji}
                  {p.tag && <span className="j-product-tag j-serif">{p.tag}</span>}
                </div>
                <div className="j-product-info">
                  <div className="j-product-name j-serif">{p.name}</div>
                  {p.price && <div className="j-product-price">{p.price}</div>}
                  {isReal && p.priceRaw > 0 ? (
                    <AddToCartButton productId={p.id} name={p.name} price={p.priceRaw} imageUrl={p.imageUrl} label="🛒 Add to Cart" className="j-product-cta j-serif" />
                  ) : site.waLink ? (
                    <a href={waProductLink(site.waLink, p.name, p.price) ?? site.waLink} target="_blank" rel="noopener" className="j-product-cta j-serif">
                      {tr.enquire}
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="j-services">
        <div className="j-label j-serif">What We Offer</div>
        <div className="j-title j-serif" style={{ marginBottom: '8px' }}>More than just jewellery</div>
        <div className="j-sub" style={{ marginBottom: '48px' }}>Complete jewellery services for every need.</div>
        <div className="j-services-grid">
          {[
            { emoji: '🔧', name: 'Repair & Restoration', desc: 'Restore your old jewellery to its original shine' },
            { emoji: '✏️', name: 'Custom Design',         desc: 'Design your dream piece with our craftsmen' },
            { emoji: '⚖️', name: 'Gold Exchange',         desc: 'Exchange your old gold at the best rates' },
            { emoji: '🏅', name: 'Hallmarking',           desc: 'BIS hallmarked gold — genuine purity guaranteed' },
          ].map((s, i) => (
            <div key={i} className="j-service-item">
              <div className="j-service-emoji">{s.emoji}</div>
              <div className="j-service-name j-serif">{s.name}</div>
              <div className="j-service-desc">{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      {hasTestimonials && (
        <section id="testimonials" className="j-testimonials">
          <div className="j-testimonials-inner">
            <div className="j-label j-serif" style={{ color: `${gold}` }}>Customer Stories</div>
            <div className="j-title j-serif" style={{ color: '#fff', marginBottom: '8px' }}>Trusted by families for generations</div>
            <div className="j-sub" style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '40px' }}>The trust of our customers is our greatest ornament.</div>
            <div className="j-testi-grid">
              {site.testimonials.map((t, i) => (
                <div key={i} className="j-testi-card">
                  <div className="j-testi-stars">{'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}</div>
                  <p className="j-testi-text">"{t.text}"</p>
                  <div className="j-testi-name j-serif">{t.name}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact / Enquiry form */}
      <section id="contact" className="j-contact">
        <div className="j-label j-serif">Get in Touch</div>
        <div className="j-title j-serif" style={{ marginBottom: '12px' }}>Send an enquiry</div>
        <p style={{ color: '#7A6B4A', fontSize: '14px', marginBottom: '32px', fontWeight: '300' }}>
          Looking for a specific piece or a custom design? We'd love to hear from you.
        </p>
        <LeadForm
          slug={site.slug}
          primaryColor={gold}
          phone={site.phone}
        />
      </section>

      {/* Footer */}
      <footer className="j-footer">
        <div className="j-footer-inner">
          <div className="j-footer-logo j-serif">{site.businessName}</div>
          <div className="j-footer-tagline">{site.tagline ?? 'Crafted with love. Worn with pride.'}</div>
          <div className="j-footer-bottom">
            <span className="j-footer-copy">© {new Date().getFullYear()} {site.businessName}. All rights reserved.</span>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              {site.phone && <a href={`tel:${site.phone}`} className="j-footer-copy" style={{ color: 'rgba(255,255,255,0.4)' }}>{site.phone}</a>}
              <span className="j-footer-copy">Powered by GrowthMark</span>
            </div>
          </div>
        </div>
      </footer>

      {/* WhatsApp float */}
      {site.waLink && (
        <a href={site.waLink} target="_blank" rel="noopener" className="j-wa" aria-label="WhatsApp">
          <svg viewBox="0 0 24 24"><path d={WA_PATH} /></svg>
        </a>
      )}
    </div>
  );
}
