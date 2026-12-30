'use client';
import { useRef, useState } from 'react';
import { Sparkles, Upload, X, Loader2, CheckCircle2, Palette, Type, Zap, RotateCcw } from 'lucide-react';
import type { AiTheme } from '@/app/sites/[slug]/types';

type Props = {
  initialPhotos:  string[];
  initialAiTheme: AiTheme | null;
};

const ANIMATION_LABELS = { subtle: 'Subtle', moderate: 'Moderate', dynamic: 'Dynamic' };
const ANIMATION_DESC   = {
  subtle:   'Gentle fades, clean transitions — best for professional / corporate businesses',
  moderate: 'Smooth hover effects, mild 3D tilt — works for most businesses',
  dynamic:  'Full 3D tilt, particles, strong motion — great for vibrant, youthful brands',
};

export default function BrandPhotosForm({ initialPhotos, initialAiTheme }: Props) {
  const [photos,    setPhotos]    = useState<string[]>(initialPhotos);
  const [previews,  setPreviews]  = useState<{ file: File; url: string }[]>([]);
  const [aiTheme,   setAiTheme]   = useState<AiTheme | null>(initialAiTheme);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [saved,     setSaved]     = useState(false);
  const [error,     setError]     = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const totalSlots   = 5;
  const usedSlots    = photos.length + previews.length;
  const canAddMore   = usedSlots < totalSlots;

  // ── Add new files ──────────────────────────────────────────────────
  function handleFiles(files: FileList | null) {
    if (!files) return;
    setError('');
    const remaining = totalSlots - usedSlots;
    const toAdd = Array.from(files).slice(0, remaining);
    const invalid = toAdd.find(f => !f.type.startsWith('image/'));
    if (invalid) { setError(`"${invalid.name}" is not an image.`); return; }
    const oversized = toAdd.find(f => f.size > 8 * 1024 * 1024);
    if (oversized) { setError(`"${oversized.name}" exceeds 8 MB.`); return; }
    const newPreviews = toAdd.map(file => ({ file, url: URL.createObjectURL(file) }));
    setPreviews(p => [...p, ...newPreviews]);
  }

  function removePreview(idx: number) {
    setPreviews(p => { URL.revokeObjectURL(p[idx].url); return p.filter((_, i) => i !== idx); });
  }

  async function removeUploaded(url: string) {
    setError('');
    const res = await fetch('/api/client/brand-photos', {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    if (res.ok) setPhotos(p => p.filter(u => u !== url));
    else setError('Could not remove photo. Try again.');
  }

  // ── Upload pending previews to Cloudinary ─────────────────────────
  async function uploadPending(): Promise<string[]> {
    if (previews.length === 0) return photos;
    setUploading(true);
    const form = new FormData();
    previews.forEach(p => form.append('photos', p.file));
    const res  = await fetch('/api/client/brand-photos', { method: 'POST', body: form });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) { setError(data.error ?? 'Upload failed'); return []; }
    previews.forEach(p => URL.revokeObjectURL(p.url));
    setPreviews([]);
    const all: string[] = data.allPhotos;
    setPhotos(all);
    return all;
  }

  // ── Generate AI theme ─────────────────────────────────────────────
  async function handleGenerate() {
    setError(''); setSaved(false);
    // 1. Upload any pending photos first
    const allUrls = await uploadPending();
    if (allUrls.length === 0) { setError('Please add at least 1 photo first.'); return; }

    // 2. Analyze with Claude Vision
    setAnalyzing(true);
    const res  = await fetch('/api/ai/analyze-theme', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ photoUrls: allUrls }),
    });
    const data = await res.json();
    setAnalyzing(false);
    if (!res.ok) { setError(data.error ?? 'Analysis failed'); return; }
    setAiTheme(data.aiTheme);
  }

  // ── Save theme to website settings ────────────────────────────────
  async function handleApply() {
    if (!aiTheme) return;
    setSaving(true); setError(''); setSaved(false);
    const res = await fetch('/api/client/website', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: { aiTheme } }),
    });
    setSaving(false);
    if (res.ok) { setSaved(true); setTimeout(() => setSaved(false), 4000); }
    else setError('Could not save theme. Try again.');
  }

  // ── Reset / clear theme ───────────────────────────────────────────
  async function handleReset() {
    setSaving(true);
    await fetch('/api/client/website', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: { aiTheme: null } }),
    });
    setSaving(false);
    setAiTheme(null);
  }

  const allPreviews: { src: string; onRemove: () => void }[] = [
    ...photos.map(url => ({ src: url, onRemove: () => removeUploaded(url) })),
    ...previews.map((p, i) => ({ src: p.url, onRemove: () => removePreview(i) })),
  ];

  return (
    <div className="space-y-5">

      {/* ── Photo grid ── */}
      <div>
        <p className="text-xs text-slate-500 mb-3">
          Upload up to 5 photos of your store, interior, products, or branding.
          Claude AI will analyse them and generate your website's color palette, fonts, and animation style.
        </p>
        <div className="grid grid-cols-5 gap-2">
          {/* Uploaded / preview slots */}
          {allPreviews.map(({ src, onRemove }, i) => (
            <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group">
              <img src={src} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button onClick={onRemove}
                  className="bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 transition-colors">
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}

          {/* Empty slots */}
          {canAddMore && Array.from({ length: totalSlots - usedSlots }).map((_, i) => (
            <div key={`empty-${i}`}
              className={`aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors
                ${i === 0 && usedSlots === 0
                  ? 'border-primary-400 bg-primary-50 hover:bg-primary-100'
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300'}`}
              onClick={() => fileRef.current?.click()}>
              <Upload size={16} className={i === 0 && usedSlots === 0 ? 'text-primary-500' : 'text-slate-300'} />
              {i === 0 && usedSlots === 0 && (
                <span className="text-xs text-primary-500 font-medium text-center px-1">Add photos</span>
              )}
            </div>
          ))}
        </div>

        {/* Hidden file input */}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={e => handleFiles(e.target.files)}
        />

        {usedSlots > 0 && (
          <button onClick={() => fileRef.current?.click()}
            className="mt-2 text-xs text-primary-600 hover:underline font-medium">
            + Add more photos ({usedSlots}/{totalSlots} used)
          </button>
        )}
      </div>

      {/* ── Generate button ── */}
      <button
        onClick={handleGenerate}
        disabled={uploading || analyzing || usedSlots === 0}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-semibold text-sm
          bg-gradient-to-r from-violet-600 to-primary-500 text-white
          hover:from-violet-700 hover:to-primary-600 transition-all
          disabled:opacity-50 disabled:cursor-not-allowed
          shadow-lg shadow-violet-500/25 hover:shadow-violet-500/35 hover:-translate-y-0.5">
        {uploading ? (
          <><Loader2 size={15} className="animate-spin" /> Uploading photos…</>
        ) : analyzing ? (
          <><Loader2 size={15} className="animate-spin" /> Claude is analysing your photos…</>
        ) : (
          <><Sparkles size={15} /> Generate AI Theme from Photos</>
        )}
      </button>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
      )}

      {/* ── AI Theme Result ── */}
      {aiTheme && (
        <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-blue-50 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-violet-600" />
              <span className="text-sm font-bold text-slate-900">AI-Generated Theme</span>
              {aiTheme.personality.length > 0 && (
                <div className="flex gap-1">
                  {aiTheme.personality.map(tag => (
                    <span key={tag} className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-medium capitalize">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <button onClick={handleReset}
              className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1 transition-colors">
              <RotateCcw size={11} /> Reset
            </button>
          </div>

          {/* Color palette */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Palette size={13} className="text-slate-500" />
              <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Color Palette</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {Object.entries(aiTheme.palette).map(([name, hex]) => (
                <div key={name} className="flex flex-col items-center gap-1">
                  <div
                    className="w-10 h-10 rounded-lg border border-black/10 shadow-sm"
                    style={{ background: hex }}
                    title={`${name}: ${hex}`}
                  />
                  <span className="text-[10px] text-slate-500 font-mono">{hex}</span>
                  <span className="text-[9px] text-slate-400 capitalize">{name.replace(/([A-Z])/g, ' $1').trim()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Font + Animation */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-lg p-3 border border-violet-100">
              <div className="flex items-center gap-1.5 mb-2">
                <Type size={13} className="text-slate-500" />
                <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Fonts</span>
              </div>
              <div className="text-sm font-bold text-slate-800" style={{ fontFamily: aiTheme.fontHeading }}>
                {aiTheme.fontHeading}
              </div>
              <div className="text-xs text-slate-500">Headings</div>
              <div className="text-sm text-slate-700 mt-1" style={{ fontFamily: aiTheme.fontBody }}>
                {aiTheme.fontBody}
              </div>
              <div className="text-xs text-slate-500">Body text</div>
            </div>

            <div className="bg-white rounded-lg p-3 border border-violet-100">
              <div className="flex items-center gap-1.5 mb-2">
                <Zap size={13} className="text-slate-500" />
                <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Animation</span>
              </div>
              <div className="flex gap-1 mb-2">
                {(['subtle', 'moderate', 'dynamic'] as const).map(level => (
                  <span key={level}
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${aiTheme.animationStyle === level
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 text-slate-500'}`}>
                    {ANIMATION_LABELS[level]}
                  </span>
                ))}
              </div>
              <div className="text-[10px] text-slate-500 leading-tight">
                {ANIMATION_DESC[aiTheme.animationStyle]}
              </div>
            </div>
          </div>

          {/* Theme preview bar */}
          <div className="rounded-lg overflow-hidden border border-violet-100" style={{ background: aiTheme.palette.background }}>
            <div className="px-4 py-3" style={{ background: aiTheme.palette.backgroundDark }}>
              <div className="text-sm font-bold" style={{ color: '#ffffff', fontFamily: aiTheme.fontHeading }}>
                {'{Business Name}'} — Hero Section
              </div>
              <div className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.65)', fontFamily: aiTheme.fontBody }}>
                Your tagline and description will appear here.
              </div>
              <div className="mt-2 inline-flex">
                <div className="text-xs font-bold px-3 py-1.5 rounded-full"
                  style={{ background: aiTheme.palette.primary, color: '#fff', fontFamily: aiTheme.fontBody }}>
                  Call to Action
                </div>
              </div>
            </div>
            <div className="px-4 py-3">
              <div className="text-sm font-bold mb-1" style={{ color: aiTheme.palette.text, fontFamily: aiTheme.fontHeading }}>
                Section Heading
              </div>
              <div className="text-xs" style={{ color: aiTheme.palette.textMuted, fontFamily: aiTheme.fontBody }}>
                Body text in your brand font will look like this across the website.
              </div>
              <div className="flex gap-2 mt-2">
                <div className="w-6 h-6 rounded-full" style={{ background: aiTheme.palette.primary }} />
                <div className="w-6 h-6 rounded-full" style={{ background: aiTheme.palette.secondary }} />
                <div className="w-6 h-6 rounded-full" style={{ background: aiTheme.palette.accent }} />
              </div>
            </div>
          </div>

          {/* Apply button */}
          <button
            onClick={handleApply}
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-semibold text-sm
              bg-gradient-to-r from-violet-600 to-primary-500 text-white hover:from-violet-700 hover:to-primary-600
              transition-all shadow-md shadow-violet-500/25 disabled:opacity-60">
            {saving ? (
              <><Loader2 size={15} className="animate-spin" /> Applying theme…</>
            ) : saved ? (
              <><CheckCircle2 size={15} /> Theme applied to your website!</>
            ) : (
              <>✨ Apply This Theme to My Website</>
            )}
          </button>
          {saved && (
            <p className="text-xs text-green-600 text-center">
              Your website is now using this AI-generated theme. Changes are live.
            </p>
          )}
        </div>
      )}

      {/* Already applied indicator */}
      {!aiTheme && initialAiTheme && (
        <p className="text-xs text-slate-400 text-center">
          A previously generated theme is active. Generate a new one to replace it.
        </p>
      )}
    </div>
  );
}
