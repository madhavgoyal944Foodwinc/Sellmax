'use client';
import { useState } from 'react';
import { Save, Eye, AlertCircle } from 'lucide-react';
import { useAdminClientId } from '@/lib/admin-client-context';

type Props = {
  metaPixelId:  string | null;
  googleTagId:  string | null;
};

export default function TrackingForm({ metaPixelId, googleTagId }: Props) {
  const adminClientId = useAdminClientId();
  const [pixel,  setPixel]  = useState(metaPixelId  ?? '');
  const [gtag,   setGtag]   = useState(googleTagId  ?? '');
  const [saving, setSaving] = useState(false);
  const [msg,    setMsg]    = useState<{ ok: boolean; text: string } | null>(null);

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/client/website', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: { metaPixelId: pixel.trim() || null, googleTagId: gtag.trim() || null }, ...(adminClientId ? { _clientId: adminClientId } : {}) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Save failed');
      setMsg({ ok: true, text: 'Tracking codes saved. Live on your website within seconds.' });
    } catch (e: any) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex gap-2 text-sm text-amber-800">
        <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />
        Only enter IDs you own and have permission to use. Incorrect IDs can break analytics.
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Meta Pixel ID</label>
          <input
            className="input font-mono text-sm"
            placeholder="e.g. 123456789012345"
            value={pixel}
            onChange={e => setPixel(e.target.value)}
          />
          <p className="text-xs text-slate-400 mt-1">Found in Meta Business Manager → Events Manager</p>
        </div>
        <div>
          <label className="label">Google Analytics 4 Measurement ID</label>
          <input
            className="input font-mono text-sm"
            placeholder="e.g. G-XXXXXXXXXX"
            value={gtag}
            onChange={e => setGtag(e.target.value)}
          />
          <p className="text-xs text-slate-400 mt-1">Found in GA4 → Admin → Data Streams</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Eye size={12} />
          Changes will fire on every page load of your public website
        </div>
        <button className="btn-primary" onClick={save} disabled={saving}>
          <Save size={15} />
          {saving ? 'Saving…' : 'Save Tracking'}
        </button>
      </div>

      {msg && (
        <div className={`p-3 rounded-xl text-sm ${msg.ok ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {msg.text}
        </div>
      )}
    </div>
  );
}
