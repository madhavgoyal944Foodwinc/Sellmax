'use client';
import { useState } from 'react';
import { Video, Link2, Upload, X, CheckCircle2, Loader2, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAdminClientId } from '@/lib/admin-client-context';

type Props = { currentUrl: string | null };

export default function HeroVideoForm({ currentUrl }: Props) {
  const adminClientId = useAdminClientId();
  const [tab,       setTab]     = useState<'url' | 'upload'>('url');
  const [url,       setUrl]     = useState(currentUrl ?? '');
  const [preview,   setPreview] = useState(currentUrl ?? '');
  const [uploading, setUpload]  = useState(false);
  const [saving,    setSaving]  = useState(false);

  const isGif = !!preview.match(/\.gif(\?|$)/i);

  /* ── URL tab ── */
  async function saveUrl() {
    if (!url.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/client/website', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: { heroVideoUrl: url.trim() }, ...(adminClientId ? { _clientId: adminClientId } : {}) }),
      });
      if (!res.ok) throw new Error();
      setPreview(url.trim());
      toast.success('Hero video saved!');
    } catch {
      toast.error('Could not save. Try again.');
    } finally {
      setSaving(false);
    }
  }

  /* ── Upload tab ── */
  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      toast.error('File too large — max 50 MB.');
      e.target.value = '';
      return;
    }

    setUpload(true);
    try {
      const form = new FormData();
      form.append('file', file);

      const res = await fetch('/api/client/website/hero-video', {
        method: 'POST',
        body: form,
      });

      let data: any = {};
      try { data = await res.json(); } catch { /* non-JSON error */ }

      if (!res.ok) throw new Error(data.error ?? `Upload failed (${res.status})`);

      setUrl(data.url);
      setPreview(data.url);
      toast.success('Video uploaded and saved!');
    } catch (err: any) {
      toast.error(err.message ?? 'Upload failed. Try again.');
    } finally {
      setUpload(false);
      e.target.value = '';
    }
  }

  /* ── Remove ── */
  async function removeVideo() {
    setSaving(true);
    try {
      const res = await fetch('/api/client/website', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: { heroVideoUrl: null }, ...(adminClientId ? { _clientId: adminClientId } : {}) }),
      });
      if (!res.ok) throw new Error();
      setUrl('');
      setPreview('');
      toast.success('Hero video removed.');
    } catch {
      toast.error('Could not remove. Try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card p-5 space-y-4">

      {/* Header row */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-sky-50 rounded-xl flex-shrink-0">
          <Video size={20} className="text-primary-600" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-slate-900">Hero Background Video / GIF</h3>
          <p className="text-slate-500 text-xs mt-0.5">
            Replace the gradient with an animated video or GIF in the hero section.
          </p>
        </div>
        {preview && (
          <button
            onClick={removeVideo}
            disabled={saving}
            className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 font-semibold
                       hover:bg-red-50 px-2 py-1 rounded-lg transition-colors disabled:opacity-40 flex-shrink-0"
          >
            <X size={12} /> Remove
          </button>
        )}
      </div>

      {/* Preview */}
      {preview && (
        <div className="relative rounded-xl overflow-hidden bg-slate-900" style={{ height: 140 }}>
          {isGif
            ? <img src={preview} alt="Hero preview" className="w-full h-full object-cover" />
            : <video src={preview} autoPlay muted loop playsInline className="w-full h-full object-cover" />
          }
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
            <div className="bg-white/20 backdrop-blur-sm rounded-full p-2">
              <Play size={18} className="text-white" fill="white" />
            </div>
          </div>
          <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs font-semibold px-2 py-0.5 rounded-full pointer-events-none">
            {isGif ? 'GIF' : 'Video'} · Live Preview
          </span>
        </div>
      )}

      {/* Tab switcher */}
      <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setTab('url')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
            ${tab === 'url' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <Link2 size={12} /> Paste URL
        </button>
        <button
          type="button"
          onClick={() => setTab('upload')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
            ${tab === 'upload' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <Upload size={12} /> Upload File
        </button>
      </div>

      {/* ── URL tab content ── */}
      {tab === 'url' && (
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1.5">
              Video or GIF URL
            </label>
            <input
              type="url"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://example.com/hero.mp4  or  https://i.giphy.com/abc.gif"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent font-mono"
            />
            <p className="text-xs text-slate-400 mt-1.5">
              Direct link to .mp4, .webm, .mov, or .gif — YouTube links won't work.
            </p>
          </div>
          <button
            type="button"
            onClick={saveUrl}
            disabled={saving || !url.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700
                       text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
            {saving ? 'Saving…' : 'Save URL'}
          </button>
        </div>
      )}

      {/* ── Upload tab content ── */}
      {tab === 'upload' && (
        <div className="space-y-3">
          {/*
            KEY: The file input sits at opacity-0 and covers the entire styled box.
            The user literally clicks the input directly — no programmatic .click(),
            no label association. Works in every browser without restriction.
          */}
          <div
            className="relative rounded-xl border-2 border-dashed border-slate-200
                       hover:border-primary-400 transition-colors overflow-hidden"
          >
            {/* Visual layer — pointer-events-none so clicks pass through to the input */}
            <div className="flex flex-col items-center justify-center gap-2 py-8 pointer-events-none select-none">
              {uploading
                ? <Loader2 size={30} className="text-primary-500 animate-spin" />
                : <Upload size={30} className="text-slate-300" />
              }
              <p className="text-sm font-semibold text-slate-700">
                {uploading ? 'Uploading, please wait…' : 'Click here to select video or GIF'}
              </p>
              <p className="text-xs text-slate-400">MP4, WebM, MOV, GIF · Max 50 MB</p>
            </div>

            {/* Transparent file input that physically covers the entire box */}
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime,image/gif,.mp4,.webm,.mov,.gif"
              onChange={handleFileChange}
              disabled={uploading}
              style={{
                position:  'absolute',
                inset:     0,
                width:     '100%',
                height:    '100%',
                opacity:   0,
                cursor:    'pointer',
                fontSize:  0,
              }}
            />
          </div>

          {uploading && (
            <div className="flex items-center gap-2 text-sm text-primary-600 font-semibold">
              <Loader2 size={14} className="animate-spin" />
              Uploading to server…
            </div>
          )}
        </div>
      )}
    </div>
  );
}
