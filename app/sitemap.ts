import type { MetadataRoute } from 'next';

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? 'https://app.growthmark.in';

const DEMO_CATEGORIES = [
  'clothing', 'salon', 'restaurant', 'clinic', 'coaching',
  'jewellery', 'real-estate', 'furniture', 'service',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE}/login`,    lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
    { url: `${BASE}/register`, lastModified: now, changeFrequency: 'yearly',  priority: 0.5 },
    { url: `${BASE}/demo`,     lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/demo/gift-store`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
  ];

  const demoRoutes: MetadataRoute.Sitemap = DEMO_CATEGORIES.map(cat => ({
    url:             `${BASE}/demo/${cat}`,
    lastModified:    now,
    changeFrequency: 'monthly' as const,
    priority:        0.6,
  }));

  return [...staticRoutes, ...demoRoutes];
}
