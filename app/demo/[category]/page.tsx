import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { DEMO_DATA, DEMO_CATEGORIES } from '@/lib/demoData';
import DefaultTemplate from '@/app/sites/[slug]/templates/DefaultTemplate';
import RestaurantTemplate from '@/app/sites/[slug]/templates/RestaurantTemplate';
import ServiceTemplate from '@/app/sites/[slug]/templates/ServiceTemplate';

type Props = { params: { category: string } };

const RESTAURANT_CATEGORIES = new Set(['restaurant', 'cafe']);
const SERVICE_CATEGORIES    = new Set(['salon_spa', 'clinic', 'gym_fitness', 'coaching', 'real_estate', 'pharmacy']);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const site = DEMO_DATA[params.category];
  if (!site) return {};
  return {
    title: `${site.businessName} — Demo Website | GrowthMark`,
    description: `See how a ${params.category.replace('_', ' ')} business website looks on GrowthMark. ${site.tagline}`,
  };
}

export default function DemoSitePage({ params }: Props) {
  const site = DEMO_DATA[params.category];
  if (!site) notFound();

  const demoCat = DEMO_CATEGORIES.find(c => c.slug === params.category);

  const bannerCss = `
    .gm-demo-banner { position: fixed; top: 0; left: 0; right: 0; z-index: 10000; background: linear-gradient(90deg, #0EA5E9, #0284C7); color: #fff; padding: 10px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-family: system-ui, sans-serif; font-size: 13px; font-weight: 600; flex-wrap: wrap; box-shadow: 0 2px 16px rgba(14,165,233,0.5); }
    .gm-demo-badge { background: rgba(255,255,255,0.2); padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
    .gm-demo-cta { display: inline-flex; align-items: center; gap: 7px; background: #fff; color: #0EA5E9; padding: 7px 16px; border-radius: 8px; font-weight: 700; font-size: 13px; text-decoration: none; transition: all 0.2s; white-space: nowrap; }
    .gm-demo-cta:hover { background: #F0F9FF; }
    .gm-demo-cta-ghost { display: inline-flex; align-items: center; gap: 7px; background: rgba(255,255,255,0.15); color: #fff; padding: 7px 16px; border-radius: 8px; font-weight: 600; font-size: 13px; text-decoration: none; border: 1px solid rgba(255,255,255,0.3); white-space: nowrap; }
    .gm-demo-cta-ghost:hover { background: rgba(255,255,255,0.25); }
    #gm-site { margin-top: 44px; }
  `;

  let template: React.ReactNode;
  if (RESTAURANT_CATEGORIES.has(params.category)) {
    template = <RestaurantTemplate site={site} />;
  } else if (SERVICE_CATEGORIES.has(params.category)) {
    template = <ServiceTemplate site={site} />;
  } else {
    template = <DefaultTemplate site={site} />;
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: bannerCss }} />
      <div className="gm-demo-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="gm-demo-badge">Demo</span>
          <span>
            {demoCat?.emoji} This is a <strong>sample {demoCat?.label ?? params.category} website</strong> — see what your business could look like
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Link href="/demo" className="gm-demo-cta-ghost">← All Demos</Link>
          <Link href="/register" className="gm-demo-cta">Get Your Free Website →</Link>
        </div>
      </div>
      {template}
    </>
  );
}
