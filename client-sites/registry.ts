/**
 * CLIENT SITES REGISTRY
 * ─────────────────────────────────────────────────────────────────────
 * Each business that needs a fully custom website gets its own folder here.
 * The folder name must exactly match the business's subdomain (the `slug`).
 *
 * HOW TO ADD A NEW CUSTOM CLIENT:
 * 1. Create folder:  client-sites/{their-subdomain}/
 * 2. Create file:    client-sites/{their-subdomain}/template.tsx
 * 3. Import + register below.
 *
 * HOW IT WORKS:
 * - sites/[slug]/page.tsx checks this registry FIRST.
 * - If a match is found → uses the custom template.
 * - If no match → falls back to DefaultTemplate / RestaurantTemplate / ServiceTemplate
 *   based on the business category stored in the database.
 *
 * BUSINESS SLUG = the subdomain stored in `clientWebsite.subdomain` in the DB.
 * Example: "sharma-electronics", "spice-garden-mumbai", "nisha-salon-pune"
 */

import type { SiteData } from '@/app/sites/[slug]/types';
import type { ComponentType } from 'react';

// ── Uncomment each line when you create the template for that client ──

// import SharmaElectronics  from './sharma-electronics/template';
// import SpiceGardenMumbai  from './spice-garden-mumbai/template';
import GiftStore           from './gift-store/template';

// ── Registry map: subdomain slug → custom template component ──────────
const registry: Record<string, ComponentType<{ site: SiteData }>> = {
  // 'sharma-electronics':  SharmaElectronics,
  // 'spice-garden-mumbai': SpiceGardenMumbai,
  'gift-store':            GiftStore,
};

/** Returns the custom template for a slug, or null to use the default. */
export function getCustomTemplate(slug: string): ComponentType<{ site: SiteData }> | null {
  return registry[slug] ?? null;
}
