import type { Metadata } from 'next';
import GiftStoreTemplate from '@/client-sites/gift-store/template';
import type { SiteData } from '@/app/sites/[slug]/types';

export const metadata: Metadata = {
  title: 'Gift Store Demo — GrowthMark',
  description: 'Preview of a gift store website built on the GrowthMark platform.',
};

const MOCK_SITE: SiteData = {
  businessName:    'Giftwala',
  businessSlug:    'gift-store',
  slug:            'gift-store',
  description:     'Mumbai\'s most loved gift boutique — handpicked, beautifully wrapped gifts for every celebration. From birthdays to weddings, we make gifting effortless.',
  tagline:         'Gifts that say it all',
  usp:             'Free gift wrapping, same-day delivery across Mumbai, and personalised cards for every order above ₹499.',
  targetAudience:  'Families, couples, and corporate gifters in Mumbai',
  city:            'Mumbai',
  state:           'Maharashtra',
  phone:           '9876543210',
  email:           'hello@giftwala.in',
  address:         'Shop 12, Linking Road, Bandra West, Mumbai — 400050',
  logoUrl:         null,
  category:        'GIFTS',
  primary:         '#D946EF',
  secondary:       '#F59E0B',
  products: [
    { id: '1', name: 'Premium Gift Hamper',         description: 'Curated hamper with chocolates, candles & gourmet treats',   price: 999,  priceUnit: 'onwards', imageUrl: null },
    { id: '2', name: 'Personalised Photo Frame',    description: 'Hand-crafted wooden frame with custom name engraving',        price: 599,  priceUnit: 'onwards', imageUrl: null },
    { id: '3', name: 'Luxury Chocolate Box',        description: 'Belgian chocolates in an elegant gift-wrapped box',           price: 749,  priceUnit: 'onwards', imageUrl: null },
    { id: '4', name: 'Fresh Floral Arrangement',    description: 'Seasonal flowers with a matching greeting card',              price: 499,  priceUnit: 'onwards', imageUrl: null },
    { id: '5', name: 'Scented Candle Set',          description: 'Set of 3 premium soy-wax candles with wooden wicks',         price: 699,  priceUnit: 'onwards', imageUrl: null },
    { id: '6', name: 'Birthday Surprise Box',       description: 'Complete birthday kit — cake, balloons & confetti',           price: 1299, priceUnit: 'onwards', imageUrl: null },
  ],
  waLink:          'https://wa.me/919876543210?text=Hi%2C+I+found+Giftwala+and+would+like+to+order+a+gift.',
  metaPixelId:     null,
  googleTagId:     null,
  businessHours:   null,
  testimonials: [
    { name: 'Priya Sharma',   text: 'Ordered a birthday hamper and it was absolutely gorgeous! The packaging was stunning and delivery was on time.',           rating: 5, designation: 'Andheri, Mumbai'  },
    { name: 'Rahul Verma',    text: 'Found the perfect anniversary gift here. The personalised photo frame brought tears of joy to my wife!',                  rating: 5, designation: 'Bandra, Mumbai'   },
    { name: 'Anjali Patel',   text: 'Best gift shop in the city. Quality products, great wrapping and super helpful staff. Highly recommend!',                 rating: 5, designation: 'Juhu, Mumbai'     },
  ],
  hindiTagline:     'हर ख़ुशी के लिए बेहतरीन तोहफ़े',
  hindiDescription: null,
  heroVideoUrl:         null,
  aiTheme:              null,
  language:             'en',
  bookingPaymentMode:   'NONE',
  bookingAdvanceAmount: 0,
};

export default function GiftStorePreviewPage() {
  return (
    <>
      {/* Demo banner */}
      <style>{`
        .gs-preview-banner {
          position: fixed; top: 0; left: 0; right: 0; z-index: 10000;
          background: linear-gradient(90deg, #D946EF, #9333EA);
          color: #fff; padding: 10px 20px;
          display: flex; align-items: center; justify-content: space-between;
          gap: 12px; font-family: system-ui, sans-serif; font-size: 13px;
          font-weight: 600; flex-wrap: wrap;
          box-shadow: 0 2px 16px rgba(217,70,239,0.5);
        }
        .gs-preview-banner a {
          color: #fff; text-decoration: underline; opacity: 0.85; font-size: 12px;
        }
      `}</style>
      <div className="gs-preview-banner">
        <span>🎁 Gift Store Template Preview — This is a demo, not the live site</span>
        <a href="/demo">← All Demos</a>
      </div>
      {/* Offset body for the banner */}
      <div style={{ paddingTop: '40px' }}>
        <GiftStoreTemplate site={MOCK_SITE} />
      </div>
    </>
  );
}
