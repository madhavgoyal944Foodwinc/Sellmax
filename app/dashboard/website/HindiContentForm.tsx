'use client';
import { useState } from 'react';
import { Save, Languages } from 'lucide-react';
import { useAdminClientId } from '@/lib/admin-client-context';

type Props = {
  hindiTagline:     string | null;
  hindiDescription: string | null;
};

export default function HindiContentForm({ hindiTagline, hindiDescription }: Props) {
  const adminClientId = useAdminClientId();
  const [tagline, setTagline] = useState(hindiTagline    ?? '');
  const [desc,    setDesc]    = useState(hindiDescription ?? '');
  const [saving,  setSaving]  = useState(false);
  const [msg,     setMsg]     = useState<{ ok: boolean; text: string } | null>(null);

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/client/website', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: {
          hindiTagline:     tagline.trim()  || null,
          hindiDescription: desc.trim()     || null,
        }, ...(adminClientId ? { _clientId: adminClientId } : {}) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Save failed');
      setMsg({ ok: true, text: 'Hindi content saved. A language toggle will appear on your website.' });
    } catch (e: any) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex gap-2 text-sm text-blue-800">
        <Languages size={15} className="flex-shrink-0 mt-0.5" />
        When you fill these fields, your website will show a Hindi / English toggle button for visitors.
      </div>

      <div>
        <label className="label">Hindi Tagline (टैगलाइन)</label>
        <input
          className="input text-sm"
          placeholder="e.g. सर्वश्रेष्ठ सेवा, सर्वोत्तम मूल्य"
          value={tagline}
          onChange={e => setTagline(e.target.value)}
          dir="auto"
        />
        <p className="text-xs text-slate-400 mt-1">Short catchy phrase in Hindi — appears in hero section</p>
      </div>

      <div>
        <label className="label">Hindi Description (विवरण)</label>
        <textarea
          className="input text-sm resize-none"
          rows={3}
          placeholder="अपने व्यवसाय के बारे में हिंदी में लिखें..."
          value={desc}
          onChange={e => setDesc(e.target.value)}
          dir="auto"
        />
        <p className="text-xs text-slate-400 mt-1">Brief description of your business in Hindi</p>
      </div>

      <div className="flex justify-end">
        <button className="btn-primary" onClick={save} disabled={saving}>
          <Save size={15} />
          {saving ? 'Saving…' : 'Save Hindi Content'}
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
