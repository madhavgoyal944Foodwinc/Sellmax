import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { getSubdomainUrl } from '@/lib/utils';
import Link from 'next/link';
import {
  ArrowLeft, Globe, ExternalLink, FileText, Search, Clock3,
  Star, Languages, Video, BarChart2, Sparkles, Eye,
} from 'lucide-react';
import { AdminClientProvider } from '@/lib/admin-client-context';
import ContentForm from '@/app/dashboard/website/ContentForm';
import SeoForm from '@/app/dashboard/website/SeoForm';
import BusinessHoursForm from '@/app/dashboard/website/BusinessHoursForm';
import TestimonialsForm from '@/app/dashboard/website/TestimonialsForm';
import TrackingForm from '@/app/dashboard/website/TrackingForm';
import HindiContentForm from '@/app/dashboard/website/HindiContentForm';
import HeroVideoForm from '@/app/dashboard/website/HeroVideoForm';
import type { BusinessHours, Testimonial, AiTheme } from '@/app/sites/[slug]/types';

export async function generateMetadata({ params }: { params: { id: string } }) {
  const c = await db.client.findUnique({ where: { id: params.id }, select: { businessName: true } });
  return { title: c ? `Edit Website: ${c.businessName}` : 'Website Editor' };
}

export default async function AdminWebsiteEditorPage({ params }: { params: { id: string } }) {
  await requireAdmin();

  const client = await db.client.findUnique({
    where: { id: params.id },
    include: { website: true },
  });
  if (!client) notFound();

  const website  = client.website;
  const settings = (website?.settings as Record<string, any>) ?? {};
  const wsUrl    = website?.subdomain ? getSubdomainUrl(website.subdomain) : null;

  return (
    <AdminClientProvider value={client.id}>
      <div className="space-y-6 max-w-4xl">

        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href={`/admin/clients/${client.id}`}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-900 font-display">
              Edit Website: {client.businessName}
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">
              Changes apply immediately to the client's live website.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/admin/clients/${client.id}/view?tab=website`}
              className="flex items-center gap-1.5 text-sm font-semibold text-amber-600 border border-amber-200 px-3 py-2 rounded-xl hover:bg-amber-50 transition-colors">
              <Eye size={14} /> Dashboard View
            </Link>
            {wsUrl && (
              <a href={wsUrl} target="_blank" rel="noopener"
                className="flex items-center gap-1.5 text-sm font-semibold text-primary-600 border border-primary-200 px-3 py-2 rounded-xl hover:bg-primary-50 transition-colors">
                <Globe size={14} /> View Live Site <ExternalLink size={12} />
              </a>
            )}
          </div>
        </div>

        {/* Website status bar */}
        <div className={`flex items-center gap-3 p-4 rounded-xl border ${website?.status === 'PUBLISHED' ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
          <div className={`w-2 h-2 rounded-full ${website?.status === 'PUBLISHED' ? 'bg-green-500' : 'bg-amber-500'}`} />
          <span className={`text-sm font-semibold ${website?.status === 'PUBLISHED' ? 'text-green-800' : 'text-amber-800'}`}>
            {website?.status === 'PUBLISHED' ? 'Website is LIVE' : 'Website is not published yet'}
          </span>
          {wsUrl && (
            <a href={wsUrl} target="_blank" rel="noopener"
              className="ml-auto text-xs text-primary-600 font-semibold hover:underline">
              {wsUrl}
            </a>
          )}
        </div>

        {/* Website Content */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <FileText size={18} className="text-primary-600 flex-shrink-0" />
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Website Content</h2>
              <p className="text-slate-400 text-xs mt-0.5">Hero tagline, about description, and unique selling point.</p>
            </div>
          </div>
          <ContentForm
            tagline={client.tagline ?? null}
            description={client.description ?? null}
            usp={client.usp ?? null}
          />
        </div>

        {/* Hero Video */}
        <HeroVideoForm currentUrl={settings.heroVideoUrl ?? null} />

        {/* SEO */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <Search size={18} className="text-primary-600 flex-shrink-0" />
            <div>
              <h2 className="font-bold text-slate-900 text-sm">SEO & Search Appearance</h2>
              <p className="text-slate-400 text-xs mt-0.5">Meta title and description for Google results.</p>
            </div>
          </div>
          <SeoForm
            metaTitle={website?.metaTitle ?? null}
            metaDescription={website?.metaDescription ?? null}
            businessName={client.businessName}
            siteUrl={wsUrl}
          />
        </div>

        {/* Business Hours */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <Clock3 size={18} className="text-primary-600 flex-shrink-0" />
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Business Hours</h2>
              <p className="text-slate-400 text-xs mt-0.5">Displayed in the contact section of the website.</p>
            </div>
          </div>
          <BusinessHoursForm initialHours={(settings.businessHours as BusinessHours) ?? null} />
        </div>

        {/* Testimonials */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <Star size={18} className="text-primary-600 flex-shrink-0" />
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Customer Testimonials</h2>
              <p className="text-slate-400 text-xs mt-0.5">Up to 5 reviews shown on the website.</p>
            </div>
          </div>
          <TestimonialsForm initialTestimonials={(settings.testimonials as Testimonial[]) ?? []} />
        </div>

        {/* Hindi Content */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <Languages size={18} className="text-primary-600 flex-shrink-0" />
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Hindi Language Support</h2>
              <p className="text-slate-400 text-xs mt-0.5">Add Hindi tagline/description for bilingual website toggle.</p>
            </div>
          </div>
          <HindiContentForm
            hindiTagline={settings.hindiTagline ?? null}
            hindiDescription={settings.hindiDescription ?? null}
          />
        </div>

        {/* Analytics & Tracking */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <BarChart2 size={18} className="text-primary-600 flex-shrink-0" />
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Analytics & Tracking</h2>
              <p className="text-slate-400 text-xs mt-0.5">Meta Pixel ID and Google Analytics 4 tracking.</p>
            </div>
          </div>
          <TrackingForm
            metaPixelId={settings.metaPixelId ?? null}
            googleTagId={settings.googleTagId ?? null}
          />
        </div>

        {/* AI Brand Theme status */}
        {settings.aiTheme && (
          <div className="card p-5" style={{ borderColor: 'rgba(139,92,246,0.25)', background: 'linear-gradient(135deg,#faf5ff 0%,#eff6ff 100%)' }}>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-violet-500 to-primary-500">
                <Sparkles size={16} className="text-white" />
              </div>
              <div className="flex-1">
                <h2 className="font-bold text-slate-900 text-sm">AI Brand Theme — Active</h2>
                <p className="text-slate-500 text-xs mt-0.5">
                  This client has an AI-generated theme applied. To change it, the client must re-upload store photos from their own dashboard or use the demo page.
                </p>
              </div>
              <span className="badge text-xs bg-violet-100 text-violet-700">✨ Active</span>
            </div>
            {(settings.aiTheme as AiTheme)?.palette && (
              <div className="flex gap-2 mt-4 pl-11">
                {Object.values((settings.aiTheme as AiTheme).palette).map((hex, i) => (
                  <div key={i} title={hex as string}
                    className="w-7 h-7 rounded-lg border border-white/50 shadow-sm flex-shrink-0"
                    style={{ backgroundColor: hex as string }} />
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </AdminClientProvider>
  );
}
