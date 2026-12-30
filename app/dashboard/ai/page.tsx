'use client';
import { useState } from 'react';
import { Sparkles, Copy, Check, RefreshCw, ChevronDown } from 'lucide-react';

const AD_TYPES = [
  { value: 'instagram_caption', label: 'Instagram Caption',   icon: '📸' },
  { value: 'facebook_ad',       label: 'Facebook Ad',         icon: '📢' },
  { value: 'whatsapp_message',  label: 'WhatsApp Broadcast',  icon: '💬' },
  { value: 'google_search_ad',  label: 'Google Search Ad',    icon: '🔍' },
  { value: 'festival_greeting', label: 'Festival Greeting',   icon: '🎉' },
  { value: 'offer_promotion',   label: 'Offer / Promotion',   icon: '🏷️' },
  { value: 'sms_marketing',     label: 'SMS Marketing',       icon: '📱' },
] as const;

type AdType = typeof AD_TYPES[number]['value'];

const LANGUAGES = [
  { value: 'english',  label: 'English'  },
  { value: 'hindi',    label: 'हिंदी'   },
  { value: 'hinglish', label: 'Hinglish' },
];

type Section = { label: string; value: string; maxChars?: number | null };

function CharBadge({ value, max }: { value: string; max?: number | null }) {
  if (!max) return null;
  const len   = value.length;
  const over  = len > max;
  return (
    <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${over ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'}`}>
      {len}/{max}
    </span>
  );
}

export default function AICopyPage() {
  const [adType,   setAdType]   = useState<AdType>('instagram_caption');
  const [language, setLanguage] = useState('english');
  const [occasion, setOccasion] = useState('');
  const [notes,    setNotes]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [sections, setSections] = useState<Section[]>([]);
  const [copied,   setCopied]   = useState<string | null>(null);
  const [error,    setError]    = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    setSections([]);
    try {
      const res = await fetch('/api/ai/copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adType, language, occasion: occasion.trim() || undefined, notes: notes.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Generation failed');
      setSections(data.sections ?? []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function copySection(label: string, value: string) {
    await navigator.clipboard.writeText(value);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  }

  async function copyAll() {
    const full = sections.map(s => `${s.label}:\n${s.value}`).join('\n\n');
    await navigator.clipboard.writeText(full);
    setCopied('all');
    setTimeout(() => setCopied(null), 2000);
  }

  const selectedType = AD_TYPES.find(t => t.value === adType);

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="page-header">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Sparkles size={22} className="text-primary-500" />
            AI Copy Generator
          </h1>
          <p className="text-slate-500 text-sm">Generate marketing copy for your business in seconds using AI.</p>
        </div>
      </div>

      {/* Ad type picker */}
      <div className="card p-5 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm">1. Choose Ad Format</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {AD_TYPES.map(t => (
            <button
              key={t.value}
              onClick={() => setAdType(t.value)}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-center text-sm font-semibold transition-all ${
                adType === t.value
                  ? 'border-primary-500 bg-primary-50 text-primary-800'
                  : 'border-slate-200 text-slate-600 hover:border-primary-300'
              }`}
            >
              <span className="text-2xl">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Options */}
      <div className="card p-5 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm">2. Options</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Language</label>
            <div className="relative">
              <select
                className="input appearance-none pr-8"
                value={language}
                onChange={e => setLanguage(e.target.value)}
              >
                {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="label">Occasion / Theme <span className="text-slate-400 font-normal">(optional)</span></label>
            <input
              className="input"
              placeholder="e.g. Diwali Sale, Grand Opening"
              value={occasion}
              onChange={e => setOccasion(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="label">Additional Instructions <span className="text-slate-400 font-normal">(optional)</span></label>
          <textarea
            className="input resize-none text-sm"
            rows={2}
            placeholder="e.g. Focus on the ₹499 offer, mention free delivery, urgent tone"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            maxLength={300}
          />
          <p className="text-xs text-slate-400 mt-1">{notes.length}/300</p>
        </div>

        <div className="flex justify-end">
          <button
            className="btn-primary gap-2"
            onClick={generate}
            disabled={loading}
          >
            {loading ? (
              <>
                <RefreshCw size={15} className="animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Sparkles size={15} />
                Generate {selectedType?.label}
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">{error}</div>
        )}
      </div>

      {/* Results */}
      {sections.length > 0 && (
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 text-sm">Generated Copy</h2>
            <div className="flex items-center gap-2">
              <button onClick={copyAll} className="btn-ghost text-xs gap-1.5">
                {copied === 'all' ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Copy All</>}
              </button>
              <button onClick={generate} disabled={loading} className="btn-ghost text-xs gap-1.5">
                <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                Regenerate
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {sections.map((s, i) => (
              <div key={i} className="bg-slate-50 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">{s.label}</span>
                    <CharBadge value={s.value} max={s.maxChars} />
                  </div>
                  <button onClick={() => copySection(s.label, s.value)} className="p-1 hover:bg-slate-200 rounded text-slate-500 transition-colors">
                    {copied === s.label ? <Check size={13} className="text-green-600" /> : <Copy size={13} />}
                  </button>
                </div>
                <div
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={e => {
                    const updated = [...sections];
                    updated[i] = { ...updated[i], value: e.currentTarget.textContent ?? '' };
                    setSections(updated);
                  }}
                  className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap outline-none focus:ring-2 focus:ring-primary-500 rounded-lg p-1 -m-1 transition-shadow"
                  dangerouslySetInnerHTML={{ __html: s.value }}
                />
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-400">Tip: Click on any section text to edit it before copying.</p>
        </div>
      )}
    </div>
  );
}
