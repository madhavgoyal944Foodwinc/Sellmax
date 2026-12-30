import LeadForm from '../LeadForm';
import VisitTracker from '../VisitTracker';
import type { SiteData } from '../types';
import { waProductLink } from './waUtils';
import { getT } from './translations';
import AddToCartButton from '../AddToCartButton';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

const DEMO_PRODUCTS = [
  { name: 'L-shaped Sectional Sofa',    price: '₹32,500', badge: 'Bestseller', emoji: '🛋️', desc: 'Premium fabric, 5-seater, available in 6 colours' },
  { name: 'King Size Bed with Storage', price: '₹18,900', badge: 'New',        emoji: '🛏️', desc: 'Engineered wood with hydraulic storage bed' },
  { name: 'Dining Table Set (6-seater)',price: '₹22,000', badge: null,         emoji: '🪑', desc: 'Sheesham wood with 6 cushioned chairs' },
  { name: 'Modular Kitchen Cabinets',   price: '₹85,000', badge: 'Premium',    emoji: '🏠', desc: 'Full modular kitchen with laminates & hardware' },
  { name: 'Study/Work Desk',            price: '₹8,500',  badge: null,         emoji: '🖥️', desc: 'Engineered wood with drawer and cable management' },
  { name: 'Wardrobe 3-door Sliding',    price: '₹28,000', badge: 'Popular',    emoji: '🚪', desc: 'Mirror-front sliding doors with internal fittings' },
  { name: 'TV Unit / Entertainment',    price: '₹12,500', badge: null,         emoji: '📺', desc: 'Wall-mounted, LED strip compatible, storage below' },
  { name: 'Bookshelf / Wall Unit',      price: '₹7,200',  badge: null,         emoji: '📚', desc: 'Modular bookshelf, 5 shelves, with side cabinet' },
];

const CATEGORIES = [
  { name: 'Living Room',  emoji: '🛋️', desc: 'Sofas, centre tables, TV units & entertainment' },
  { name: 'Bedroom',      emoji: '🛏️', desc: 'Beds, wardrobes, dressers & side tables' },
  { name: 'Dining',       emoji: '🪑', desc: 'Dining sets, bar units & kitchen cabinets' },
  { name: 'Office',       emoji: '💼', desc: 'Work desks, chairs, bookshelves & storage' },
];

export default function FurnitureTemplate({ site }: { site: SiteData }) {
  const tr = getT(site.language);
  const primary = '#3B2518'; // dark walnut
  const accent  = '#D4813A'; // warm amber
  const sand    = '#F5EFE6'; // warm sand
  const cream   = '#FDFAF6';

  const isReal = site.products && site.products.length > 0;
  const displayProducts = isReal
    ? site.products.slice(0, 8).map((p, i) => ({
        id:       p.id,
        name:     p.name,
        price:    p.price ? `₹${Number(p.price).toLocaleString('en-IN')}` : '',
        priceRaw: p.price ? Number(p.price) * 100 : 0,
        badge:    null as string | null,
        emoji:    DEMO_PRODUCTS[i % DEMO_PRODUCTS.length].emoji,
        desc:     p.description ?? '',
        imageUrl: p.imageUrl,
      }))
    : DEMO_PRODUCTS.map((p, i) => ({ id: `demo-${i}`, ...p, priceRaw: 0, imageUrl: null }));

  const hasTestimonials = site.testimonials && site.testimonials.length > 0;

  return (
    <div id="gm-furniture" style={{ fontFamily: "'Inter', sans-serif", background: cream, color: primary, minHeight: '100vh' }}>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');
        #gm-furniture * { box-sizing: border-box; margin: 0; padding: 0; }
        #gm-furniture a { text-decoration: none; color: inherit; }
        #gm-furniture img { max-width: 100%; display: block; }
        .fu-serif { font-family: 'DM Serif Display', Georgia, serif; }
        .fu-sans  { font-family: 'DM Sans', sans-serif; }

        .fu-nav { position: sticky; top: 0; z-index: 100; background: ${primary}; display: flex; align-items: center; justify-content: space-between; padding: 0 32px; height: 68px; }
        .fu-logo { display: flex; align-items: center; gap: 10px; }
        .fu-logo img { height: 36px; width: auto; border-radius: 6px; }
        .fu-logo-name { font-family: 'DM Serif Display', serif; font-size: 20px; color: #fff; letter-spacing: 0.5px; }
        .fu-nav-links { display: flex; gap: 28px; }
        .fu-nav-links a { font-size: 13px; color: rgba(255,255,255,0.65); font-weight: 400; transition: color 0.2s; }
        .fu-nav-links a:hover { color: #fff; }
        .fu-nav-cta { background: ${accent}; color: #fff; padding: 10px 22px; border-radius: 50px; font-size: 13px; font-weight: 600; font-family: 'DM Sans', sans-serif; transition: background 0.2s, transform 0.1s; }
        .fu-nav-cta:hover { background: #c47030; transform: translateY(-1px); }

        .fu-hero { background: ${sand}; padding: 72px 32px; overflow: hidden; }
        .fu-hero-inner { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 64px; align-items: center; }
        .fu-hero-eyebrow { font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 2.5px; text-transform: uppercase; color: ${accent}; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; }
        .fu-hero-eyebrow::before { content: ''; display: block; width: 24px; height: 1px; background: ${accent}; }
        .fu-hero h1 { font-family: 'DM Serif Display', serif; font-size: 56px; line-height: 1.08; color: ${primary}; margin-bottom: 20px; }
        .fu-hero h1 em { font-style: italic; color: ${accent}; }
        .fu-hero p { font-family: 'DM Sans', sans-serif; color: #7A6355; font-size: 15px; line-height: 1.7; font-weight: 300; margin-bottom: 32px; max-width: 400px; }
        .fu-hero-btn { display: inline-flex; align-items: center; gap: 8px; background: ${primary}; color: #fff; padding: 15px 30px; border-radius: 50px; font-size: 14px; font-weight: 600; font-family: 'DM Sans', sans-serif; transition: background 0.2s, transform 0.1s; }
        .fu-hero-btn:hover { background: #2A180E; transform: translateY(-1px); }
        .fu-hero-btn.ghost { background: transparent; color: ${primary}; border: 1.5px solid ${primary}44; margin-left: 12px; }
        .fu-hero-btn.ghost:hover { border-color: ${primary}; background: ${primary}0A; }
        .fu-hero-mosaic { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .fu-hero-tile { background: ${primary}18; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 56px; }
        .fu-hero-tile:first-child { grid-column: 1 / -1; padding: 36px; }
        .fu-hero-tile:not(:first-child) { padding: 24px; }
        .fu-hero-cred { display: flex; gap: 24px; margin-top: 40px; border-top: 1px solid ${primary}22; padding-top: 32px; }
        .fu-cred-num { font-family: 'DM Serif Display', serif; font-size: 28px; color: ${primary}; }
        .fu-cred-label { font-family: 'DM Sans', sans-serif; font-size: 11px; color: #9A8878; margin-top: 2px; }

        .fu-marquee-wrap { background: ${primary}; padding: 12px 0; overflow: hidden; }
        .fu-marquee { display: flex; gap: 0; animation: fu-scroll 24s linear infinite; white-space: nowrap; }
        .fu-marquee-item { padding: 0 32px; font-family: 'DM Sans', sans-serif; font-size: 11px; letter-spacing: 2px; color: rgba(255,255,255,0.5); text-transform: uppercase; font-weight: 500; }
        .fu-marquee-item b { color: ${accent}; }
        @keyframes fu-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }

        .fu-section { padding: 72px 32px; max-width: 1100px; margin: 0 auto; }
        .fu-label { font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 2.5px; text-transform: uppercase; color: ${accent}; margin-bottom: 10px; }
        .fu-title { font-family: 'DM Serif Display', serif; font-size: 42px; color: ${primary}; margin-bottom: 8px; line-height: 1.15; }
        .fu-sub { font-family: 'DM Sans', sans-serif; font-size: 15px; color: #7A6355; font-weight: 300; line-height: 1.6; margin-bottom: 48px; max-width: 500px; }

        .fu-cat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .fu-cat-card { background: ${sand}; border-radius: 20px; padding: 28px 20px; text-align: center; border: 1px solid ${primary}0F; transition: transform 0.2s, box-shadow 0.2s; }
        .fu-cat-card:hover { transform: translateY(-4px); box-shadow: 0 10px 28px rgba(59,37,24,0.08); }
        .fu-cat-emoji { font-size: 40px; margin-bottom: 14px; }
        .fu-cat-name { font-family: 'DM Serif Display', serif; font-size: 18px; color: ${primary}; margin-bottom: 6px; }
        .fu-cat-desc { font-family: 'DM Sans', sans-serif; font-size: 12px; color: #9A8878; line-height: 1.5; }

        .fu-products { background: ${sand}; padding: 72px 32px; }
        .fu-products-inner { max-width: 1100px; margin: 0 auto; }
        .fu-products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 20px; }
        .fu-product-card { background: #fff; border-radius: 20px; overflow: hidden; border: 1px solid ${primary}0F; transition: transform 0.2s, box-shadow 0.2s; }
        .fu-product-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(59,37,24,0.1); }
        .fu-product-img { aspect-ratio: 4/3; background: ${sand}; display: flex; align-items: center; justify-content: center; font-size: 56px; position: relative; overflow: hidden; }
        .fu-product-img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .fu-product-badge { position: absolute; top: 10px; left: 10px; background: ${primary}; color: #fff; font-size: 10px; font-weight: 600; letter-spacing: 0.5px; padding: 3px 8px; border-radius: 50px; font-family: 'DM Sans', sans-serif; }
        .fu-product-badge.new { background: ${accent}; }
        .fu-product-info { padding: 14px 16px 18px; }
        .fu-product-name { font-family: 'DM Serif Display', serif; font-size: 16px; color: ${primary}; margin-bottom: 4px; }
        .fu-product-desc { font-family: 'DM Sans', sans-serif; font-size: 12px; color: #9A8878; margin-bottom: 10px; line-height: 1.4; }
        .fu-product-price { font-family: 'DM Sans', sans-serif; font-size: 18px; font-weight: 700; color: ${primary}; }
        .fu-product-cta { display: block; text-align: center; margin-top: 10px; padding: 8px; background: ${primary}0A; color: ${primary}; font-size: 12px; font-weight: 600; border-radius: 10px; transition: background 0.2s; font-family: 'DM Sans', sans-serif; }
        .fu-product-cta:hover { background: ${primary}18; }

        .fu-promise { background: ${primary}; padding: 72px 32px; }
        .fu-promise-inner { max-width: 1100px; margin: 0 auto; }
        .fu-promise-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
        .fu-promise-item { text-align: center; padding: 24px 16px; }
        .fu-promise-emoji { font-size: 40px; margin-bottom: 16px; }
        .fu-promise-name { font-family: 'DM Serif Display', serif; font-size: 18px; color: #fff; margin-bottom: 8px; }
        .fu-promise-desc { font-family: 'DM Sans', sans-serif; font-size: 12px; color: rgba(255,255,255,0.5); line-height: 1.6; }

        .fu-testi { padding: 72px 32px; max-width: 1100px; margin: 0 auto; }
        .fu-testi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 24px; }
        .fu-testi-card { background: ${sand}; border-radius: 20px; padding: 28px; border: 1px solid ${primary}0F; }
        .fu-testi-stars { color: ${accent}; font-size: 16px; letter-spacing: 2px; margin-bottom: 14px; }
        .fu-testi-text { font-family: 'DM Sans', sans-serif; font-size: 14px; color: #5A4A3A; line-height: 1.7; margin-bottom: 20px; font-style: italic; }
        .fu-testi-name { font-family: 'DM Serif Display', serif; font-size: 17px; color: ${primary}; }

        .fu-contact { padding: 72px 32px; max-width: 700px; margin: 0 auto; text-align: center; }

        .fu-footer { background: ${primary}; padding: 48px 32px 24px; }
        .fu-footer-inner { max-width: 1100px; margin: 0 auto; }
        .fu-footer-name { font-family: 'DM Serif Display', serif; font-size: 22px; color: ${accent}; margin-bottom: 8px; }
        .fu-footer-desc { font-family: 'DM Sans', sans-serif; font-size: 13px; color: rgba(255,255,255,0.4); margin-bottom: 32px; line-height: 1.6; }
        .fu-footer-bottom { border-top: 1px solid rgba(255,255,255,0.08); padding-top: 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
        .fu-footer-copy { font-family: 'DM Sans', sans-serif; font-size: 12px; color: rgba(255,255,255,0.3); }

        .fu-wa { position: fixed; bottom: 24px; right: 24px; z-index: 999; width: 56px; height: 56px; background: #25D366; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 20px rgba(37,211,102,0.4); transition: transform 0.2s; }
        .fu-wa:hover { transform: scale(1.1); }
        .fu-wa svg { width: 28px; height: 28px; fill: #fff; }

        @media (max-width: 768px) {
          .fu-hero-inner { grid-template-columns: 1fr; }
          .fu-hero h1 { font-size: 40px; }
          .fu-hero-mosaic { display: none; }
          .fu-nav-links { display: none; }
          .fu-cat-grid { grid-template-columns: 1fr 1fr; }
          .fu-promise-grid { grid-template-columns: 1fr 1fr; }
        }
      `}</style>

      <VisitTracker slug={site.slug} />

      <nav className="fu-nav">
        <div className="fu-logo">
          {site.logoUrl && <img src={site.logoUrl} alt={site.businessName} />}
          <span className="fu-logo-name">{site.businessName}</span>
        </div>
        <div className="fu-nav-links">
          <a href="#categories">Collections</a>
          <a href="#products">Products</a>
          <a href="#testimonials">Reviews</a>
          <a href="#contact">Contact</a>
        </div>
        {site.waLink
          ? <a href={site.waLink} target="_blank" rel="noopener" className="fu-nav-cta">{tr.getQuote}</a>
          : <a href="#contact" className="fu-nav-cta">{tr.getQuote}</a>}
      </nav>

      <section className="fu-hero">
        <div className="fu-hero-inner">
          <div>
            <div className="fu-hero-eyebrow">{site.city}, {site.state}</div>
            <h1>
              {site.tagline ?? (<>Furniture that tells <em>your story</em></>)}
            </h1>
            <p>{site.description ?? 'Handcrafted solid wood and modular furniture for every room. Built to last a lifetime, designed to impress.'}</p>
            <div>
              {site.waLink && <a href={site.waLink} target="_blank" rel="noopener" className="fu-hero-btn">💬 {tr.getQuote}</a>}
              <a href="#products" className="fu-hero-btn ghost">{tr.ourProducts}</a>
            </div>
            <div className="fu-hero-cred">
              {[
                { num: '15+', label: 'Years Craftsmanship' },
                { num: '2000+', label: 'Happy Homes' },
                { num: '5yr', label: 'Warranty on All Products' },
              ].map(c => (
                <div key={c.num}>
                  <div className="fu-cred-num">{c.num}</div>
                  <div className="fu-cred-label">{c.label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="fu-hero-mosaic">
            <div className="fu-hero-tile">🛋️</div>
            <div className="fu-hero-tile" style={{ padding: '24px' }}>🛏️</div>
            <div className="fu-hero-tile" style={{ padding: '24px' }}>🪑</div>
          </div>
        </div>
      </section>

      <div className="fu-marquee-wrap">
        <div className="fu-marquee">
          {Array.from({ length: 2 }).flatMap(() => [
            '✦ SOLID WOOD FURNITURE', '✦ CUSTOM DIMENSIONS', '✦ 5-YEAR WARRANTY',
            '✦ FREE HOME DELIVERY', '✦ FREE INSTALLATION', '✦ BIS CERTIFIED WOOD',
          ]).map((item, i) => (
            <span key={i} className="fu-marquee-item">{item}</span>
          ))}
        </div>
      </div>

      <section id="categories" className="fu-section">
        <div className="fu-label">Collections</div>
        <div className="fu-title">Shop by room</div>
        <div className="fu-sub">Whatever room you're furnishing, we have the perfect piece.</div>
        <div className="fu-cat-grid">
          {CATEGORIES.map((c, i) => (
            <div key={i} className="fu-cat-card">
              <div className="fu-cat-emoji">{c.emoji}</div>
              <div className="fu-cat-name">{c.name}</div>
              <div className="fu-cat-desc">{c.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="fu-products">
        <div className="fu-products-inner" id="products">
          <div className="fu-label">Featured Products</div>
          <div className="fu-title" style={{ marginBottom: '8px' }}>Our bestsellers</div>
          <div className="fu-sub">Most popular pieces from our showroom floor.</div>
          <div className="fu-products-grid">
            {displayProducts.map((p, i) => (
              <div key={i} className="fu-product-card">
                <div className="fu-product-img">
                  {p.imageUrl ? <img src={p.imageUrl} alt={p.name} /> : p.emoji}
                  {p.badge && <span className={`fu-product-badge ${p.badge === 'New' ? 'new' : ''}`}>{p.badge}</span>}
                </div>
                <div className="fu-product-info">
                  <div className="fu-product-name">{p.name}</div>
                  {p.desc && <div className="fu-product-desc">{p.desc}</div>}
                  {p.price && <div className="fu-product-price">{p.price}</div>}
                  {isReal && p.priceRaw > 0 ? (
                    <AddToCartButton productId={p.id} name={p.name} price={p.priceRaw} imageUrl={p.imageUrl} label="🛒 Add to Cart" className="fu-product-cta" />
                  ) : site.waLink ? (
                    <a href={waProductLink(site.waLink, p.name, p.price, 'order') ?? site.waLink} target="_blank" rel="noopener" className="fu-product-cta">
                      {tr.orderNow} →
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="fu-promise">
        <div className="fu-promise-inner">
          <div className="fu-label" style={{ color: `${accent}` }}>Our Promise</div>
          <div className="fu-title" style={{ color: '#fff', marginBottom: '8px' }}>Why families trust us</div>
          <div className="fu-sub" style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '48px' }}>Every piece is built with care, delivered with love.</div>
          <div className="fu-promise-grid">
            {[
              { emoji: '🌳', name: 'Premium Wood',      desc: 'Solid sheesham, teak and engineered woods — all BIS certified' },
              { emoji: '🔧', name: 'Custom Made',        desc: 'Customise size, colour and finish to match your home perfectly' },
              { emoji: '🚚', name: 'Free Delivery',      desc: 'Free home delivery and professional installation across the city' },
              { emoji: '🛡️', name: '5-Year Warranty',   desc: 'Every product comes with a comprehensive 5-year quality guarantee' },
            ].map((p, i) => (
              <div key={i} className="fu-promise-item">
                <div className="fu-promise-emoji">{p.emoji}</div>
                <div className="fu-promise-name">{p.name}</div>
                <div className="fu-promise-desc">{p.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {hasTestimonials && (
        <section id="testimonials" className="fu-testi">
          <div className="fu-label">Customer Reviews</div>
          <div className="fu-title" style={{ marginBottom: '8px' }}>Loved by 2000+ homes</div>
          <div className="fu-sub">Hear from customers who chose us for their dream home.</div>
          <div className="fu-testi-grid">
            {site.testimonials.map((t, i) => (
              <div key={i} className="fu-testi-card">
                <div className="fu-testi-stars">{'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}</div>
                <p className="fu-testi-text">"{t.text}"</p>
                <div className="fu-testi-name">{t.name}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="contact" className="fu-contact">
        <div className="fu-label">Get in Touch</div>
        <div className="fu-title" style={{ marginBottom: '12px' }}>Request a free quote</div>
        <p style={{ color: '#7A6355', fontSize: '14px', marginBottom: '32px', fontFamily: "'DM Sans', sans-serif" }}>
          Tell us what you need and our design team will get back to you with a quote and 3D preview within 24 hours.
        </p>
        <LeadForm
          slug={site.slug}
          primaryColor={primary}
          phone={site.phone}
        />
      </section>

      <footer className="fu-footer">
        <div className="fu-footer-inner">
          <div className="fu-footer-name">{site.businessName}</div>
          <div className="fu-footer-desc">{site.description ?? `Quality furniture for every home in ${site.city}.`}</div>
          <div className="fu-footer-bottom">
            <span className="fu-footer-copy">© {new Date().getFullYear()} {site.businessName}. All rights reserved.</span>
            <span className="fu-footer-copy">Powered by GrowthMark</span>
          </div>
        </div>
      </footer>

      {site.waLink && (
        <a href={site.waLink} target="_blank" rel="noopener" className="fu-wa" aria-label="WhatsApp">
          <svg viewBox="0 0 24 24"><path d={WA_PATH} /></svg>
        </a>
      )}
    </div>
  );
}
