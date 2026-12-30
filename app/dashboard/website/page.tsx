import { getClientFromSession } from '@/lib/auth';
import { getSubdomainUrl } from '@/lib/utils';
import { redirect } from 'next/navigation';
import { Globe, ExternalLink, CheckCircle2, Clock, Edit, Package, Search, FileText, Share2, BarChart2, Clock3, Star, Languages, Sparkles } from 'lucide-react';
import Link from 'next/link';
import CustomDomainForm from './CustomDomainForm';
import SeoForm from './SeoForm';
import ContentForm from './ContentForm';
import WebsiteShareCard from './WebsiteShareCard';
import TrackingForm from './TrackingForm';
import BusinessHoursForm from './BusinessHoursForm';
import TestimonialsForm from './TestimonialsForm';
import HindiContentForm from './HindiContentForm';
import HeroVideoForm from './HeroVideoForm';
import BrandPhotosForm from './BrandPhotosForm';
import LanguageForm from './LanguageForm';
import BookingPaymentForm from './BookingPaymentForm';
import InvoiceSettingsForm from './InvoiceSettingsForm';
import type { BusinessHours, Testimonial, AiTheme } from '@/app/sites/[slug]/types';

export default async function WebsitePage() {
  let client;
  try { ({ client } = await getClientFromSession()); }
  catch { redirect('/login'); }

  const website  = client.website;
  const settings = (website?.settings as Record<string, any>) ?? {};
  const products = await (await import('@/lib/db')).db.product.findMany({
    where: { clientId: client.id }, orderBy: { sortOrder: 'asc' },
  });

  const wsUrl = website?.subdomain
    ? getSubdomainUrl(website.subdomain)
    : null;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Website</h1>
          <p className="text-slate-500 text-sm">View and manage your business website.</p>
        </div>
        {wsUrl && (
          <a href={wsUrl} target="_blank" rel="noopener" className="btn-primary text-sm gap-2">
            <ExternalLink size={14} /> View Website
          </a>
        )}
      </div>

      {/* Website status card */}
      <div className="card p-6">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl ${website?.status === 'PUBLISHED' ? 'bg-green-50' : 'bg-amber-50'}`}>
            <Globe size={28} className={website?.status === 'PUBLISHED' ? 'text-green-600' : 'text-amber-600'} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-xl font-bold text-slate-900 font-display">{client.businessName}</h2>
              <span className={`badge text-xs ${website?.status === 'PUBLISHED' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                {website?.status === 'PUBLISHED' ? '● Live' : '● Setting Up'}
              </span>
            </div>
            {wsUrl ? (
              <a href={wsUrl} target="_blank" rel="noopener"
                className="text-primary-600 hover:underline text-sm mt-1 inline-flex items-center gap-1">
                {wsUrl} <ExternalLink size={11} />
              </a>
            ) : (
              <p className="text-slate-400 text-sm mt-1">Your website URL will appear here once it's set up.</p>
            )}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
          {[
            { label: 'Mobile Friendly',    done: true },
            { label: 'WhatsApp Button',    done: true },
            { label: 'Lead Capture Form',  done: true },
            { label: 'Product Catalogue',  done: products.length > 0 },
            { label: 'Custom Domain',      done: !!website?.customDomain },
            { label: 'SEO Optimised',      done: !!(website?.metaTitle && website?.metaDescription) },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-2 text-sm">
              {item.done
                ? <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" />
                : <Clock size={16} className="text-slate-300 flex-shrink-0" />}
              <span className={item.done ? 'text-slate-700' : 'text-slate-400'}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* AI Brand Theme from Photos */}
      <div className="card p-5 space-y-4" style={{ borderColor: 'rgba(139,92,246,0.25)', background: 'linear-gradient(135deg, #faf5ff 0%, #eff6ff 100%)' }}>
        <div className="flex items-center gap-3 border-b border-violet-100 pb-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-violet-500 to-primary-500">
            <Sparkles size={16} className="text-white" />
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-slate-900 text-sm">AI Brand Theme</h2>
            <p className="text-slate-500 text-xs mt-0.5">
              Upload photos of your store — Claude AI will read the colors, vibe, and personality to design your entire website theme.
            </p>
          </div>
          {settings.aiTheme && (
            <span className="badge text-xs bg-violet-100 text-violet-700">✨ Active</span>
          )}
        </div>
        <BrandPhotosForm
          initialPhotos={(settings.brandPhotos as string[]) ?? []}
          initialAiTheme={(settings.aiTheme as AiTheme) ?? null}
        />
      </div>

      {/* Share + QR */}
      {wsUrl && (
        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <Share2 size={18} className="text-primary-600 flex-shrink-0" />
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Share Your Website</h2>
              <p className="text-slate-400 text-xs mt-0.5">Copy the link, share on WhatsApp, or download a QR code for print.</p>
            </div>
          </div>
          <WebsiteShareCard siteUrl={wsUrl} businessName={client.businessName} />
        </div>
      )}

      {/* Website Content */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <FileText size={18} className="text-primary-600 flex-shrink-0" />
          <div>
            <h2 className="font-bold text-slate-900 text-sm">Website Content</h2>
            <p className="text-slate-400 text-xs mt-0.5">Edit the hero headline, about section, and your unique selling point.</p>
          </div>
        </div>
        <ContentForm
          tagline={client.tagline ?? null}
          description={client.description ?? null}
          usp={client.usp ?? null}
        />
      </div>

      {/* Hero Video / GIF */}
      <HeroVideoForm currentUrl={settings.heroVideoUrl ?? null} />

      {/* SEO Settings */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <Search size={18} className="text-primary-600 flex-shrink-0" />
          <div>
            <h2 className="font-bold text-slate-900 text-sm">SEO & Search Appearance</h2>
            <p className="text-slate-400 text-xs mt-0.5">Control how your website appears in Google search results.</p>
          </div>
        </div>
        <SeoForm
          metaTitle={website?.metaTitle ?? null}
          metaDescription={website?.metaDescription ?? null}
          businessName={client.businessName}
          siteUrl={wsUrl}
        />
      </div>

      {/* Products catalogue */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-bold text-slate-900">Products & Services</h2>
            <p className="text-slate-400 text-xs mt-0.5">These appear on your website and in AI-generated creatives.</p>
          </div>
          <Link href="/dashboard/settings" className="btn-ghost text-sm gap-2">
            <Edit size={14} /> Manage in Settings
          </Link>
        </div>
        {products.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <Package size={28} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm">No products added yet. Add them in Settings.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {products.map(p => (
              <div key={p.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                {p.imageUrl && (
                  <img src={p.imageUrl} alt={p.name}
                    className="w-full h-32 object-cover rounded-lg mb-3" />
                )}
                <div className="font-semibold text-slate-900 text-sm">{p.name}</div>
                {p.description && <div className="text-slate-500 text-xs mt-1 line-clamp-2">{p.description}</div>}
                {p.price && <div className="text-primary-600 font-bold text-sm mt-2">₹{Number(p.price).toLocaleString('en-IN')}</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Analytics & Tracking */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <BarChart2 size={18} className="text-primary-600 flex-shrink-0" />
          <div>
            <h2 className="font-bold text-slate-900 text-sm">Analytics & Tracking</h2>
            <p className="text-slate-400 text-xs mt-0.5">Connect your Meta Pixel and Google Analytics 4 to your website.</p>
          </div>
        </div>
        <TrackingForm
          metaPixelId={settings.metaPixelId ?? null}
          googleTagId={settings.googleTagId ?? null}
        />
      </div>

      {/* Business Hours */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <Clock3 size={18} className="text-primary-600 flex-shrink-0" />
          <div>
            <h2 className="font-bold text-slate-900 text-sm">Business Hours</h2>
            <p className="text-slate-400 text-xs mt-0.5">Show customers when you're open. Displayed in the contact section.</p>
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
            <p className="text-slate-400 text-xs mt-0.5">Add up to 5 customer reviews to build trust on your website.</p>
          </div>
        </div>
        <TestimonialsForm initialTestimonials={(settings.testimonials as Testimonial[]) ?? []} />
      </div>

      {/* Website Language */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <Languages size={18} className="text-primary-600 flex-shrink-0" />
          <div>
            <h2 className="font-bold text-slate-900 text-sm">Website Language</h2>
            <p className="text-slate-400 text-xs mt-0.5">Choose the language for buttons and CTAs on your website.</p>
          </div>
        </div>
        <LanguageForm current={website?.language ?? 'en'} />
      </div>

      {/* Booking Payment */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <span className="text-lg">💳</span>
          <div>
            <h2 className="font-bold text-slate-900 text-sm">Booking Payment</h2>
            <p className="text-slate-400 text-xs mt-0.5">Collect advance or full payment when customers book an appointment online.</p>
          </div>
        </div>
        <BookingPaymentForm
          initialMode={(settings.bookingPaymentMode as any) ?? 'NONE'}
          initialAmount={settings.bookingAdvanceAmount ?? 0}
        />
      </div>

      {/* Invoice Settings */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <span className="text-lg">🧾</span>
          <div>
            <h2 className="font-bold text-slate-900 text-sm">Invoice &amp; GST Settings</h2>
            <p className="text-slate-400 text-xs mt-0.5">Configure GST rate shown on order invoices. Set your GSTIN in Business Settings.</p>
          </div>
        </div>
        <InvoiceSettingsForm initialGstPercent={settings.invoiceGstPercent ?? 0} />
      </div>

      {/* Hindi Content */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <Languages size={18} className="text-primary-600 flex-shrink-0" />
          <div>
            <h2 className="font-bold text-slate-900 text-sm">Hindi Language Support</h2>
            <p className="text-slate-400 text-xs mt-0.5">Add Hindi content to let visitors toggle between Hindi and English.</p>
          </div>
        </div>
        <HindiContentForm
          hindiTagline={settings.hindiTagline ?? null}
          hindiDescription={settings.hindiDescription ?? null}
        />
      </div>

      {/* Custom domain */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <Globe size={18} className="text-primary-600 flex-shrink-0" />
          <div>
            <h2 className="font-bold text-slate-900 text-sm">Custom Domain</h2>
            <p className="text-slate-400 text-xs mt-0.5">Connect your own domain (e.g. www.yourbusiness.in) to your website.</p>
          </div>
          {website?.customDomain && (
            <span className="ml-auto badge text-xs bg-green-100 text-green-800">Connected</span>
          )}
        </div>
        <CustomDomainForm
          currentDomain={website?.customDomain ?? null}
          subdomain={website?.subdomain ?? null}
        />
      </div>
    </div>
  );
}
