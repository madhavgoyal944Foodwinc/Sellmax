'use client';
import { useState } from 'react';
import { Save, Loader2, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAdminClientId } from '@/lib/admin-client-context';

type Props = {
  metaTitle:       string | null;
  metaDescription: string | null;
  businessName:    string;
  siteUrl:         string | null;
};

function charColor(len: number, max: number): string {
  const pct = len / max;
  if (pct < 0.8)  return 'text-green-600';
  if (pct <= 1.0) return 'text-amber-500';
  return 'text-red-500';
}

export default function SeoForm({ metaTitle, metaDescription, businessName, siteUrl }: Props) {
  const adminClientId = useAdminClientId();
  const [title,       setTitle]   = useState(metaTitle       ?? '');
  const [description, setDesc]    = useState(metaDescription ?? '');
  const [saving,      setSaving]  = useState(false);

  const previewTitle = title.trim() || businessName;
  const previewDesc  = description.trim() || 'Visit our website to learn more about our products and services.';
  const previewUrl   = siteUrl ?? 'https://your-business.growthmark.in';

  async function save() {
    setSaving(true);
    try {
      const res = await fetch('/api/client/website', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metaTitle:       title.trim()       || null,
          metaDescription: description.trim() || null,
          ...(adminClientId ? { _clientId: adminClientId } : {}),
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('SEO details saved!');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="label">Page Title</label>
          <span className={`text-xs font-semibold ${charColor(title.length, 60)}`}>
            {title.length}/60
          </span>
        </div>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          className="input"
          placeholder={businessName}
          maxLength={70}
        />
        <p className="text-xs text-slate-400 mt-1">Appears in browser tab and Google results. Aim for under 60 characters.</p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="label">Meta Description</label>
          <span className={`text-xs font-semibold ${charColor(description.length, 155)}`}>
            {description.length}/155
          </span>
        </div>
        <textarea
          value={description}
          onChange={e => setDesc(e.target.value)}
          className="input resize-none"
          rows={3}
          placeholder="Describe your business in 1-2 sentences for Google..."
          maxLength={200}
        />
        <p className="text-xs text-slate-400 mt-1">Shown under your site title in Google search results. Aim for 120–155 characters.</p>
      </div>

      {/* Google SERP preview */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Search size={12} className="text-slate-400" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Google Preview</span>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-4 h-4 rounded-full bg-slate-200 flex-shrink-0" />
            <div>
              <div className="text-xs text-slate-600 leading-none">{businessName}</div>
              <div className="text-xs text-slate-400 leading-none mt-0.5 truncate max-w-xs">{previewUrl}</div>
            </div>
          </div>
          <div className="text-blue-700 text-base font-medium leading-tight hover:underline cursor-pointer truncate">
            {previewTitle.length > 60 ? previewTitle.slice(0, 57) + '...' : previewTitle}
          </div>
          <div className="text-slate-600 text-sm mt-1 leading-snug line-clamp-2">
            {previewDesc.length > 155 ? previewDesc.slice(0, 152) + '...' : previewDesc}
          </div>
        </div>
      </div>

      <button onClick={save} disabled={saving}
        className="btn-primary text-sm gap-2 disabled:opacity-60">
        {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
        Save SEO Details
      </button>
    </div>
  );
}
