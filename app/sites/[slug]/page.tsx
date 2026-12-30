import { db } from '@/lib/db';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import type { SiteData } from './types';
import DefaultTemplate from './templates/DefaultTemplate';
import RestaurantTemplate from './templates/RestaurantTemplate';
import ServiceTemplate from './templates/ServiceTemplate';
import SalonTemplate from './templates/SalonTemplate';
import ClothingTemplate from './templates/ClothingTemplate';
import JewelleryTemplate from './templates/JewelleryTemplate';
import RealEstateTemplate from './templates/RealEstateTemplate';
import CoachingTemplate from './templates/CoachingTemplate';
import ClinicTemplate from './templates/ClinicTemplate';
import FurnitureTemplate from './templates/FurnitureTemplate';
import { getCustomTemplate } from '@/client-sites/registry';
import CartWrapper from './CartWrapper';

export const revalidate = 300;

type Props = { params: { slug: string } };

const RESTAURANT_CATEGORIES = new Set(['RESTAURANT', 'CAFE']);
const SERVICE_CATEGORIES    = new Set(['SALON_SPA', 'CLINIC', 'GYM_FITNESS', 'COACHING', 'REAL_ESTATE', 'PHARMACY']);

function formatWhatsApp(phone: string) {
  const d = phone.replace(/\D/g, '');
  if (d.startsWith('91') && d.length === 12) return d;
  if (d.startsWith('0')  && d.length === 11) return '91' + d.slice(1);
  if (d.length === 10) return '91' + d;
  return d;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const website = await db.clientWebsite.findUnique({
    where: { subdomain: params.slug },
    include: { client: true },
  });
  if (!website) return {};
  const c = website.client;
  const title = website.metaTitle ?? c.businessName;
  const desc  = website.metaDescription ?? c.description ??
    `${c.businessName} in ${c.city}, ${c.state}. Contact us today.`;
  return {
    title,
    description: desc,
    openGraph: { title, description: desc, images: c.logoUrl ? [c.logoUrl] : [] },
  };
}

export default async function ClientSitePage({ params }: Props) {
  const [website, pixelSetting, gtmSetting] = await Promise.all([
    db.clientWebsite.findUnique({
      where: { subdomain: params.slug },
      include: {
        client: {
          include: {
            products: {
              where: { isActive: true },
              orderBy: { sortOrder: 'asc' },
              take: 12,
            },
          },
        },
      },
    }),
    db.platformSetting.findUnique({ where: { key: 'metaPixelId' } }),
    db.platformSetting.findUnique({ where: { key: 'googleTagId' } }),
  ]);

  if (!website) return notFound();
  if (website.status === 'DRAFT') return notFound();

  const { client }   = website;
  const wsSettings   = (website.settings as Record<string, any>) ?? {};
  const colors       = (client.brandColors as { primary?: string; secondary?: string }) ?? {};
  const primary      = colors.primary   ?? '#0EA5E9';
  const secondary    = colors.secondary ?? '#F59E0B';
  const phone        = client.phone ?? '';
  const wa           = formatWhatsApp(client.whatsappNumber ?? phone);
  const waLink       = wa
    ? `https://wa.me/${wa}?text=Hi%2C%20I%20found%20your%20website%20and%20would%20like%20to%20enquire.`
    : null;

  const site: SiteData = {
    businessName:   client.businessName,
    businessSlug:   website.subdomain,
    description:    client.description,
    tagline:        client.tagline,
    usp:            client.usp,
    targetAudience: client.targetAudience,
    city:           client.city,
    state:          client.state,
    phone,
    logoUrl:        client.logoUrl,
    category:       client.category,
    email:          client.email,
    address:        client.address,
    primary,
    secondary,
    products: client.products.map(p => ({
      id:          p.id,
      name:        p.name,
      description: p.description,
      price:       p.price,
      imageUrl:    p.imageUrl,
      priceUnit:   p.priceUnit,
    })),
    slug:              params.slug,
    waLink,
    // Per-client pixel/GA — fall back to platform-wide setting
    metaPixelId:       wsSettings.metaPixelId   ?? pixelSetting?.value ?? null,
    googleTagId:       wsSettings.googleTagId   ?? gtmSetting?.value   ?? null,
    businessHours:     wsSettings.businessHours ?? null,
    testimonials:      wsSettings.testimonials  ?? [],
    hindiTagline:      wsSettings.hindiTagline   ?? null,
    hindiDescription:  wsSettings.hindiDescription ?? null,
    heroVideoUrl:      wsSettings.heroVideoUrl   ?? null,
    // AI-generated brand theme from photo analysis
    aiTheme:           wsSettings.aiTheme        ?? null,
    language:          website.language          ?? 'en',
    bookingPaymentMode:   wsSettings.bookingPaymentMode   ?? 'NONE',
    bookingAdvanceAmount: wsSettings.bookingAdvanceAmount ?? 0,
  };

  // JSON-LD LocalBusiness structured data
  const siteUrl = `${process.env.NEXT_PUBLIC_SITE_BASE_URL ?? 'https://growthmark.in'}/${params.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name:        client.businessName,
    description: client.description ?? undefined,
    url:         siteUrl,
    telephone:   client.phone       ?? undefined,
    email:       client.email       ?? undefined,
    image:       client.logoUrl     ?? undefined,
    address: {
      '@type':          'PostalAddress',
      addressLocality:  client.city,
      addressRegion:    client.state,
      addressCountry:   'IN',
      ...(client.address ? { streetAddress: client.address } : {}),
    },
  };

  // Categories that sell physical/digital products → show cart
  const CART_CATEGORIES = new Set(['CLOTHING', 'JEWELLERY', 'FURNITURE', 'RESTAURANT', 'CAFE']);
  const hasCart = CART_CATEGORIES.has(client.category) || (!SERVICE_CATEGORIES.has(client.category) && !RESTAURANT_CATEGORIES.has(client.category) && client.products.length > 0);

  // Check for a fully custom per-client template first
  const CustomTemplate = getCustomTemplate(params.slug);
  if (CustomTemplate) {
    const inner = (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <CustomTemplate site={site} />
      </>
    );
    return hasCart ? <CartWrapper slug={params.slug}>{inner}</CartWrapper> : inner;
  }

  // Fall back to category-based shared templates
  const TemplateNode =
    RESTAURANT_CATEGORIES.has(client.category)  ? <RestaurantTemplate site={site} />  :
    client.category === 'SALON_SPA'              ? <SalonTemplate site={site} />       :
    client.category === 'CLOTHING'               ? <ClothingTemplate site={site} />    :
    client.category === 'JEWELLERY'              ? <JewelleryTemplate site={site} />   :
    client.category === 'REAL_ESTATE'            ? <RealEstateTemplate site={site} />  :
    client.category === 'COACHING'               ? <CoachingTemplate site={site} />    :
    client.category === 'CLINIC'                 ? <ClinicTemplate site={site} />      :
    client.category === 'FURNITURE'              ? <FurnitureTemplate site={site} />   :
    SERVICE_CATEGORIES.has(client.category)      ? <ServiceTemplate site={site} />     :
                                                   <DefaultTemplate site={site} />;

  const pageContent = (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {TemplateNode}
    </>
  );

  return hasCart
    ? <CartWrapper slug={params.slug}>{pageContent}</CartWrapper>
    : pageContent;
}
