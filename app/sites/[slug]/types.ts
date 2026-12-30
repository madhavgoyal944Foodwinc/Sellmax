export type SiteProduct = {
  id: string;
  name: string;
  description: string | null;
  price: any;
  imageUrl: string | null;
  priceUnit: string | null;
};

export type BusinessHours = {
  [day: string]: { open: string; close: string; closed: boolean };
};

export type Testimonial = {
  name: string;
  text: string;
  rating: number;
  designation?: string | null;
};

export type AiThemePalette = {
  primary:        string;
  secondary:      string;
  accent:         string;
  background:     string;
  backgroundDark: string;
  text:           string;
  textMuted:      string;
};

export type AiTheme = {
  palette:        AiThemePalette;
  fontPreset:     'modern' | 'classic' | 'playful' | 'minimal' | 'elegant' | 'bold';
  fontUrl:        string;
  fontHeading:    string;
  fontBody:       string;
  animationStyle: 'subtle' | 'moderate' | 'dynamic';
  personality:    string[];
  generatedAt:    string;
};

export type SiteData = {
  businessName: string;
  businessSlug: string;
  description: string | null;
  tagline: string | null;
  usp: string | null;
  targetAudience: string | null;
  city: string;
  state: string;
  phone: string;
  logoUrl: string | null;
  category: string;
  email: string | null;
  address: string | null;
  primary: string;
  secondary: string;
  products: SiteProduct[];
  slug: string;
  waLink: string | null;
  metaPixelId: string | null;
  googleTagId: string | null;
  // Website settings (Tier 3)
  businessHours: BusinessHours | null;
  testimonials: Testimonial[];
  hindiTagline: string | null;
  hindiDescription: string | null;
  heroVideoUrl: string | null;
  // AI-generated brand theme (from photo analysis)
  aiTheme: AiTheme | null;
  // Website language
  language: string; // en | hi | ta | te | mr | gu
  // Booking payment
  bookingPaymentMode:   string; // NONE | ADVANCE | FULL
  bookingAdvanceAmount: number; // paise
};
