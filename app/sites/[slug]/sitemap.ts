import type { MetadataRoute } from 'next';
import { db } from '@/lib/db';

type Props = { params: { slug: string } };

export default async function sitemap({ params }: Props): Promise<MetadataRoute.Sitemap> {
  const website = await db.clientWebsite.findUnique({
    where:   { subdomain: params.slug },
    include: { client: { select: { category: true } } },
  });

  if (!website || website.status === 'DRAFT') return [];

  // In production, client sites live on subdomains (slug.growthmark.in)
  // This sitemap is accessible at that subdomain via middleware rewrite
  const siteBase = process.env.NEXT_PUBLIC_SITE_BASE_URL
    ? `https://${params.slug}.${process.env.NEXT_PUBLIC_PLATFORM_DOMAIN ?? 'growthmark.in'}`
    : `${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3001'}/sites/${params.slug}`;

  const publishedAt = website.publishedAt ?? website.createdAt;

  const routes: MetadataRoute.Sitemap = [
    { url: siteBase, lastModified: publishedAt, changeFrequency: 'weekly', priority: 1.0 },
  ];

  // Service businesses get a #booking section
  const SERVICE_CATS = new Set(['SALON_SPA','CLINIC','GYM_FITNESS','COACHING','REAL_ESTATE']);
  if (SERVICE_CATS.has(website.client.category)) {
    routes.push({ url: `${siteBase}#booking`, lastModified: publishedAt, changeFrequency: 'weekly', priority: 0.8 });
  }

  return routes;
}
