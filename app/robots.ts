import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://app.growthmark.in';

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/demo', '/login', '/register'],
        disallow: ['/dashboard/', '/admin/', '/api/', '/onboarding/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
