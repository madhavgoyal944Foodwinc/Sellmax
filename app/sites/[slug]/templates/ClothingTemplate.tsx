import LeadForm from '../LeadForm';
import VisitTracker from '../VisitTracker';
import type { SiteData } from '../types';
import { waProductLink } from './waUtils';
import { resolveTheme } from '../applyAiTheme';
import { getT } from './translations';
import AddToCartButton from '../AddToCartButton';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

const DEMO_PRODUCTS = [
  { name: 'Banarasi Silk Saree',      price: '₹4,599',  tag: 'Bestseller', emoji: '🥻' },
  { name: 'Embroidered Anarkali',      price: '₹2,999',  tag: 'New',        emoji: '👗' },
  { name: 'Cotton Kurti Set',          price: '₹1,199',  tag: 'Popular',    emoji: '👘' },
  { name: 'Bridal Lehenga Choli',      price: '₹18,999', tag: 'Premium',    emoji: '🌸' },
  { name: 'Printed Georgette Saree',   price: '₹1,899',  tag: null,         emoji: '🥻' },
  { name: 'Indo-Western Co-ord Set',   price: '₹2,499',  tag: 'Trending',   emoji: '✨' },
  { name: 'Linen Straight Kurta',      price: '₹899',    tag: null,         emoji: '👕' },
  { name: 'Dupatta & Palazzo Set',     price: '₹1,399',  tag: 'New',        emoji: '🎀' },
];

const DEMO_COLLECTIONS = [
  { name: 'Bridal & Wedding',    emoji: '👰', desc: 'Lehengas, sarees & suits for your big day' },
  { name: 'Festive Wear',        emoji: '🪔', desc: 'Ethnic pieces for every celebration' },
  { name: 'Everyday Casuals',    emoji: '☀️', desc: 'Comfortable kurtis, sets & western wear' },
  { name: 'Office & Formal',     emoji: '💼', desc: 'Smart ethnic & western work-ready looks' },
];

export default function ClothingTemplate({ site }: { site: SiteData }) {
  const t = resolveTheme(site);
  const tr = getT(site.language);
  const primary  = t.primary   || '#7C3AED'; // deep violet
  const accent   = '#D4A843';                // gold
  const dark     = '#1A1025';
  const cream    = '#FDFAF5';

  const isReal = site.products && site.products.length > 0;
  const displayProducts = isReal
    ? site.products.slice(0, 8).map((p, i) => ({
        id:       p.id,
        name:     p.name,
        price:    p.price ? `₹${Number(p.price).toLocaleString('en-IN')}` : '',
        priceRaw: p.price ? Number(p.price) * 100 : 0, // paise
        tag:      null as string | null,
        emoji:    DEMO_PRODUCTS[i % DEMO_PRODUCTS.length].emoji,
        imageUrl: p.imageUrl,
        desc:     p.description ?? '',
      }))
    : DEMO_PRODUCTS.map((p, i) => ({ id: `demo-${i}`, ...p, priceRaw: 0, imageUrl: null, desc: '' }));

  const hasTestimonials = site.testimonials && site.testimonials.length > 0;

  return (
    <div id="gm-clothing" style={{ fontFamily: "'Inter', 'Helvetica Neue', sans-serif", background: cream, color: dark, minHeight: '100vh' }}>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Inter:wght@300;400;500;600&display=swap');
        #gm-clothing * { box-sizing: border-box; margin: 0; padding: 0; }
        #gm-clothing a { text-decoration: none; color: inherit; }
        #gm-clothing img { max-width: 100%; display: block; }
        .cloth-serif { font-family: 'Playfair Display', Georgia, serif; }

        /* Announcement bar */
        .cloth-announcement {
          background: ${dark}; color: rgba(255,255,255,0.85); text-align: center;
          font-size: 12px; letter-spacing: 1.5px; padding: 8px 16px; font-weight: 500;
        }
        .cloth-announcement b { color: ${accent}; }

        /* Nav */
        .cloth-nav {
          position: sticky; top: 0; z-index: 100;
          background: rgba(253,250,245,0.95); backdrop-filter: blur(12px);
          border-bottom: 1px solid #EDE8E0;
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 24px; height: 64px; gap: 16px;
        }
        .cloth-logo { display: flex; align-items: center; gap: 10px; }
        .cloth-logo img { height: 36px; width: auto; }
        .cloth-logo-name { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: ${dark}; }
        .cloth-nav-links { display: flex; gap: 28px; }
        .cloth-nav-links a { font-size: 13px; font-weight: 500; color: #5A4F5A; letter-spacing: 0.3px; transition: color 0.2s; }
        .cloth-nav-links a:hover { color: ${dark}; }
        .cloth-nav-cta {
          background: ${dark}; color: #fff; border: none; padding: 10px 20px;
          font-size: 13px; font-weight: 600; border-radius: 50px; cursor: pointer; letter-spacing: 0.3px;
          transition: background 0.2s, transform 0.1s;
        }
        .cloth-nav-cta:hover { background: #2D1E3A; transform: translateY(-1px); }

        /* Hero */
        .cloth-hero {
          display: grid; grid-template-columns: 1fr 1fr;
          min-height: 85vh; overflow: hidden;
        }
        .cloth-hero-left {
          display: flex; flex-direction: column; justify-content: center;
          padding: 60px 48px; background: ${cream};
        }
        .cloth-eyebrow {
          display: inline-flex; align-items: center; gap: 8px;
          font-size: 11px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase;
          color: ${primary}; margin-bottom: 20px;
        }
        .cloth-eyebrow::before { content: ''; display: block; width: 24px; height: 1px; background: ${primary}; }
        .cloth-hero-h1 { font-family: 'Playfair Display', serif; font-size: 56px; font-weight: 700; line-height: 1.08; color: ${dark}; margin-bottom: 20px; }
        .cloth-hero-h1 em { font-style: italic; color: ${primary}; }
        .cloth-hero-sub { font-size: 16px; color: #6B5F6B; font-weight: 300; line-height: 1.7; margin-bottom: 36px; max-width: 400px; }
        .cloth-hero-btns { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
        .cloth-btn-primary {
          background: ${dark}; color: #fff; padding: 14px 28px; border-radius: 50px;
          font-size: 14px; font-weight: 600; letter-spacing: 0.3px; border: none; cursor: pointer;
          transition: background 0.2s, transform 0.1s;
        }
        .cloth-btn-primary:hover { background: #2D1E3A; transform: translateY(-1px); }
        .cloth-btn-outline {
          background: transparent; color: ${dark}; padding: 14px 28px; border-radius: 50px;
          font-size: 14px; font-weight: 600; letter-spacing: 0.3px; border: 1.5px solid ${dark}; cursor: pointer;
          transition: all 0.2s;
        }
        .cloth-btn-outline:hover { background: ${dark}; color: #fff; }
        .cloth-hero-right {
          display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr;
          gap: 0;
        }
        .cloth-hero-tile {
          background: linear-gradient(135deg, ${primary}22, ${primary}11);
          display: flex; align-items: center; justify-content: center; font-size: 64px;
          position: relative; overflow: hidden;
        }
        .cloth-hero-tile:nth-child(1) { background: #E8D5F0; grid-row: 1 / -1; }
        .cloth-hero-tile:nth-child(2) { background: #F5EBD5; }
        .cloth-hero-tile:nth-child(3) { background: #D5E8E8; }
        .cloth-hero-tile img { width: 100%; height: 100%; object-fit: cover; position: absolute; inset: 0; }

        /* Marquee strip */
        .cloth-marquee-wrap { background: ${dark}; padding: 14px 0; overflow: hidden; }
        .cloth-marquee { display: flex; gap: 0; animation: marquee-left 20s linear infinite; white-space: nowrap; }
        .cloth-marquee-item { padding: 0 32px; font-size: 12px; letter-spacing: 2px; color: rgba(255,255,255,0.6); text-transform: uppercase; font-weight: 500; }
        .cloth-marquee-item b { color: ${accent}; }
        @keyframes marquee-left { from { transform: translateX(0); } to { transform: translateX(-50%); } }

        /* Collections */
        .cloth-collections { padding: 80px 24px; max-width: 1100px; margin: 0 auto; }
        .cloth-section-label { font-size: 11px; font-weight: 600; letter-spacing: 3px; text-transform: uppercase; color: ${primary}; margin-bottom: 10px; }
        .cloth-section-title { font-family: 'Playfair Display', serif; font-size: 42px; font-weight: 700; line-height: 1.2; color: ${dark}; margin-bottom: 8px; }
        .cloth-section-sub { color: #6B5F6B; font-size: 15px; font-weight: 300; line-height: 1.6; margin-bottom: 48px; max-width: 500px; }
        .cloth-collection-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
        .cloth-collection-card {
          background: #fff; border-radius: 24px; padding: 32px 28px;
          border: 1px solid #EDE8E0; display: flex; gap: 20px; align-items: flex-start;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .cloth-collection-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.07); }
        .cloth-collection-emoji { font-size: 36px; flex-shrink: 0; }
        .cloth-collection-name { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: ${dark}; margin-bottom: 6px; }
        .cloth-collection-desc { font-size: 14px; color: #7A6F7A; line-height: 1.5; }

        /* Products */
        .cloth-products { padding: 80px 24px; background: #F7F2F9; }
        .cloth-products-inner { max-width: 1100px; margin: 0 auto; }
        .cloth-products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; }
        .cloth-product-card {
          background: #fff; border-radius: 20px; overflow: hidden;
          border: 1px solid #EDE8E0; transition: transform 0.2s, box-shadow 0.2s;
        }
        .cloth-product-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.08); }
        .cloth-product-img {
          aspect-ratio: 3/4; background: linear-gradient(135deg, #E8D5F0, #F5E8D5);
          display: flex; align-items: center; justify-content: center; font-size: 56px;
          position: relative; overflow: hidden;
        }
        .cloth-product-img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .cloth-product-tag {
          position: absolute; top: 12px; left: 12px;
          background: ${dark}; color: #fff; font-size: 10px; font-weight: 700; letter-spacing: 1px;
          padding: 3px 8px; border-radius: 50px;
        }
        .cloth-product-tag.new { background: ${primary}; }
        .cloth-product-tag.trending { background: #E97C2A; }
        .cloth-product-tag.premium { background: ${accent}; color: ${dark}; }
        .cloth-product-info { padding: 14px 16px 18px; }
        .cloth-product-name { font-family: 'Playfair Display', serif; font-size: 15px; font-weight: 700; color: ${dark}; margin-bottom: 6px; }
        .cloth-product-price { font-size: 17px; font-weight: 700; color: ${primary}; }
        .cloth-product-cta {
          display: block; text-align: center; margin-top: 10px; padding: 8px;
          background: ${dark}11; color: ${dark}; font-size: 12px; font-weight: 600; border-radius: 10px;
          transition: background 0.2s;
        }
        .cloth-product-cta:hover { background: ${dark}22; }

        /* USP strip */
        .cloth-usp-strip { background: ${primary}; padding: 48px 24px; }
        .cloth-usp-inner { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
        .cloth-usp-item { text-align: center; }
        .cloth-usp-emoji { font-size: 32px; margin-bottom: 10px; }
        .cloth-usp-title { font-family: 'Playfair Display', serif; font-size: 17px; font-weight: 700; color: #fff; margin-bottom: 4px; }
        .cloth-usp-desc { font-size: 13px; color: rgba(255,255,255,0.65); line-height: 1.5; }

        /* Testimonials */
        .cloth-testimonials { padding: 80px 24px; max-width: 1100px; margin: 0 auto; }
        .cloth-testi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 24px; }
        .cloth-testi-card { background: #fff; border-radius: 20px; padding: 28px; border: 1px solid #EDE8E0; }
        .cloth-testi-stars { color: ${accent}; font-size: 16px; letter-spacing: 2px; margin-bottom: 14px; }
        .cloth-testi-text { font-size: 15px; color: #5A4F5A; line-height: 1.65; margin-bottom: 20px; font-style: italic; }
        .cloth-testi-name { font-family: 'Playfair Display', serif; font-size: 16px; font-weight: 700; color: ${dark}; }

        /* CTA banner */
        .cloth-cta-banner { background: ${dark}; padding: 72px 24px; text-align: center; }
        .cloth-cta-h2 { font-family: 'Playfair Display', serif; font-size: 42px; font-weight: 700; color: #fff; margin-bottom: 16px; }
        .cloth-cta-h2 em { font-style: italic; color: ${accent}; }
        .cloth-cta-p { font-size: 16px; color: rgba(255,255,255,0.6); margin-bottom: 32px; font-weight: 300; }

        /* Enquiry form */
        .cloth-form-section { padding: 80px 24px; max-width: 640px; margin: 0 auto; text-align: center; }

        /* Footer */
        .cloth-footer { background: #100A18; padding: 48px 24px 24px; }
        .cloth-footer-top { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 48px; margin-bottom: 40px; }
        .cloth-footer-brand-name { font-family: 'Playfair Display', serif; font-size: 22px; font-weight: 700; color: #fff; margin-bottom: 10px; }
        .cloth-footer-desc { font-size: 13px; color: rgba(255,255,255,0.4); line-height: 1.6; max-width: 260px; }
        .cloth-footer-col-title { font-size: 10px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; color: rgba(255,255,255,0.4); margin-bottom: 14px; }
        .cloth-footer-link { display: block; font-size: 13px; color: rgba(255,255,255,0.6); margin-bottom: 8px; transition: color 0.2s; }
        .cloth-footer-link:hover { color: #fff; }
        .cloth-footer-bottom { max-width: 1100px; margin: 0 auto; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
        .cloth-footer-copy { font-size: 12px; color: rgba(255,255,255,0.3); }

        /* WhatsApp float */
        .cloth-wa { position: fixed; bottom: 24px; right: 24px; z-index: 999;
          width: 56px; height: 56px; background: #25D366; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 20px rgba(37,211,102,0.4); transition: transform 0.2s; }
        .cloth-wa:hover { transform: scale(1.1); }
        .cloth-wa svg { width: 28px; height: 28px; fill: #fff; }

        @media (max-width: 768px) {
          .cloth-hero { grid-template-columns: 1fr; }
          .cloth-hero-right { display: none; }
          .cloth-hero-h1 { font-size: 38px; }
          .cloth-nav-links { display: none; }
          .cloth-collection-grid { grid-template-columns: 1fr; }
          .cloth-usp-inner { grid-template-columns: 1fr 1fr; }
          .cloth-footer-top { grid-template-columns: 1fr; gap: 24px; }
        }
      `}</style>

      <VisitTracker slug={site.slug} />

      {/* Announcement bar */}
      <div className="cloth-announcement">
        ✨ New collection just arrived! &nbsp;<b>Free shipping</b> on orders above ₹999 &nbsp;·&nbsp; WhatsApp us to place your order
      </div>

      {/* Nav */}
      <nav className="cloth-nav">
        <div className="cloth-logo">
          {site.logoUrl && <img src={site.logoUrl} alt={site.businessName} />}
          <span className="cloth-logo-name">{site.businessName}</span>
        </div>
        <div className="cloth-nav-links">
          <a href="#collections">Collections</a>
          <a href="#products">Shop</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>
        {site.waLink ? (
          <a href={site.waLink} target="_blank" rel="noopener" className="cloth-nav-cta">{tr.orderNow}</a>
        ) : (
          <a href="#contact" className="cloth-nav-cta">{tr.orderNow}</a>
        )}
      </nav>

      {/* Hero */}
      <section className="cloth-hero">
        <div className="cloth-hero-left">
          <div className="cloth-eyebrow">{site.city} &nbsp;·&nbsp; {site.state}</div>
          <h1 className="cloth-hero-h1 cloth-serif">
            {site.tagline ?? <>Dress with <em>grace</em> &amp; confidence</>}
          </h1>
          <p className="cloth-hero-sub">{site.description ?? 'Discover curated ethnic and western wear for every occasion — from daily casuals to bridal exclusives.'}</p>
          <div className="cloth-hero-btns">
            {site.waLink ? (
              <a href={site.waLink} target="_blank" rel="noopener" className="cloth-btn-primary">
                {tr.whatsappUs}
              </a>
            ) : null}
            <a href="#products" className="cloth-btn-outline">{tr.viewAll}</a>
          </div>
        </div>
        <div className="cloth-hero-right">
          <div className="cloth-hero-tile">🥻</div>
          <div className="cloth-hero-tile" style={{ fontSize: '48px' }}>✨</div>
          <div className="cloth-hero-tile" style={{ fontSize: '48px' }}>👗</div>
        </div>
      </section>

      {/* Marquee */}
      <div className="cloth-marquee-wrap">
        <div className="cloth-marquee">
          {Array.from({ length: 2 }).flatMap(() => [
            '✦ NEW ARRIVALS', '✦ BRIDAL COLLECTION', '✦ FESTIVE WEAR', '✦ ETHNIC FUSION',
            '✦ FLAT 20% OFF ON FIRST ORDER', '✦ FAST DELIVERY ACROSS INDIA', '✦ CUSTOM STITCHING AVAILABLE',
          ]).map((item, i) => (
            <span key={i} className="cloth-marquee-item">{item}</span>
          ))}
        </div>
      </div>

      {/* Collections */}
      <section id="collections" className="cloth-collections">
        <div className="cloth-section-label">Shop by Occasion</div>
        <div className="cloth-section-title cloth-serif">Collections for every moment</div>
        <div className="cloth-section-sub">Whether it's a wedding, festival, or everyday wear — we have something perfect for you.</div>
        <div className="cloth-collection-grid">
          {DEMO_COLLECTIONS.map((c, i) => (
            <div key={i} className="cloth-collection-card">
              <div className="cloth-collection-emoji">{c.emoji}</div>
              <div>
                <div className="cloth-collection-name cloth-serif">{c.name}</div>
                <div className="cloth-collection-desc">{c.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Products */}
      <section id="products" className="cloth-products">
        <div className="cloth-products-inner">
          <div className="cloth-section-label">Featured Products</div>
          <div className="cloth-section-title cloth-serif" style={{ marginBottom: '8px' }}>
            Our bestsellers
          </div>
          <div className="cloth-section-sub">Hand-picked favourites loved by our customers.</div>
          <div className="cloth-products-grid">
            {displayProducts.map((p, i) => (
              <div key={i} className="cloth-product-card">
                <div className="cloth-product-img">
                  {p.imageUrl
                    ? <img src={p.imageUrl} alt={p.name} />
                    : p.emoji}
                  {p.tag && (
                    <span className={`cloth-product-tag ${
                      p.tag === 'New' ? 'new' : p.tag === 'Trending' ? 'trending' : p.tag === 'Premium' ? 'premium' : ''
                    }`}>{p.tag}</span>
                  )}
                </div>
                <div className="cloth-product-info">
                  <div className="cloth-product-name cloth-serif">{p.name}</div>
                  {p.price && <div className="cloth-product-price">{p.price}</div>}
                  {isReal && p.priceRaw > 0 ? (
                    <AddToCartButton
                      productId={p.id}
                      name={p.name}
                      price={p.priceRaw}
                      imageUrl={p.imageUrl}
                      label="🛒 Add to Cart"
                      className="cloth-product-cta"
                    />
                  ) : site.waLink ? (
                    <a href={waProductLink(site.waLink, p.name, p.price, 'order') ?? site.waLink} target="_blank" rel="noopener" className="cloth-product-cta">
                      {tr.orderNow} →
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* USP Strip */}
      <section className="cloth-usp-strip">
        <div className="cloth-usp-inner">
          {[
            { emoji: '🧵', title: 'Quality Fabrics',  desc: 'Hand-picked materials from trusted weavers across India' },
            { emoji: '✂️', title: 'Custom Stitching', desc: 'Get it stitched to your perfect measurements' },
            { emoji: '🚚', title: 'Pan-India Delivery', desc: 'Fast, safe delivery across all major cities' },
            { emoji: '💬', title: 'Easy Returns',      desc: 'Not happy? Return or exchange within 7 days' },
          ].map((u, i) => (
            <div key={i} className="cloth-usp-item">
              <div className="cloth-usp-emoji">{u.emoji}</div>
              <div className="cloth-usp-title cloth-serif">{u.title}</div>
              <div className="cloth-usp-desc">{u.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      {hasTestimonials && (
        <section id="about" className="cloth-testimonials">
          <div className="cloth-section-label">Happy Customers</div>
          <div className="cloth-section-title cloth-serif">What our customers love</div>
          <div className="cloth-section-sub" style={{ marginBottom: '40px' }}>Real reviews from real people.</div>
          <div className="cloth-testi-grid">
            {site.testimonials.map((t, i) => (
              <div key={i} className="cloth-testi-card">
                <div className="cloth-testi-stars">{'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}</div>
                <p className="cloth-testi-text">"{t.text}"</p>
                <div className="cloth-testi-name cloth-serif">{t.name}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="cloth-cta-banner">
        <h2 className="cloth-cta-h2 cloth-serif">
          Ready to find your<br /><em>perfect outfit?</em>
        </h2>
        <p className="cloth-cta-p">Message us on WhatsApp and our stylist will help you pick the perfect piece.</p>
        {site.waLink && (
          <a href={site.waLink} target="_blank" rel="noopener" className="cloth-btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            💬 Chat with our Stylist
          </a>
        )}
      </section>

      {/* Enquiry Form */}
      <section id="contact" className="cloth-form-section">
        <div className="cloth-section-label">Get in Touch</div>
        <div className="cloth-section-title cloth-serif" style={{ marginBottom: '12px' }}>Send us an enquiry</div>
        <p style={{ color: '#7A6F7A', fontSize: '14px', marginBottom: '32px' }}>
          Have a custom order or styling question? Drop us a message.
        </p>
        <LeadForm
          slug={site.slug}
          primaryColor={primary}
          phone={site.phone}
        />
      </section>

      {/* Footer */}
      <footer className="cloth-footer">
        <div className="cloth-footer-top">
          <div>
            <div className="cloth-footer-brand-name cloth-serif">{site.businessName}</div>
            <div className="cloth-footer-desc">
              {site.description ?? 'Premium ethnic & western wear for every occasion. Quality fabrics, beautiful designs.'}
            </div>
          </div>
          <div>
            <div className="cloth-footer-col-title">Shop</div>
            {['New Arrivals', 'Sarees', 'Kurtis', 'Lehengas', 'Western Wear'].map(l => (
              <span key={l} className="cloth-footer-link">{l}</span>
            ))}
          </div>
          <div>
            <div className="cloth-footer-col-title">Contact</div>
            {site.phone && <span className="cloth-footer-link">{site.phone}</span>}
            {site.email && <span className="cloth-footer-link">{site.email}</span>}
            {site.address && <span className="cloth-footer-link" style={{ whiteSpace: 'pre-line' }}>{site.address}</span>}
            {site.waLink && <a href={site.waLink} className="cloth-footer-link" target="_blank" rel="noopener">WhatsApp</a>}
          </div>
        </div>
        <div className="cloth-footer-bottom">
          <span className="cloth-footer-copy">© {new Date().getFullYear()} {site.businessName}. All rights reserved.</span>
          <span className="cloth-footer-copy">Powered by GrowthMark</span>
        </div>
      </footer>

      {/* WhatsApp float */}
      {site.waLink && (
        <a href={site.waLink} target="_blank" rel="noopener" className="cloth-wa" aria-label="WhatsApp">
          <svg viewBox="0 0 24 24"><path d={WA_PATH} /></svg>
        </a>
      )}
    </div>
  );
}
