'use client';
import { useState } from 'react';
import { Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAdminClientId } from '@/lib/admin-client-context';

type Props = {
  tagline:     string | null;
  description: string | null;
  usp:         string | null;
};

export default function ContentForm({ tagline, description, usp }: Props) {
  const adminClientId = useAdminClientId();
  const [form, setForm] = useState({
    tagline:     tagline     ?? '',
    description: description ?? '',
    usp:         usp         ?? '',
  });
  const [saving, setSaving] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }));

  async function save() {
    setSaving(true);
    try {
      const res = await fetch('/api/client/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tagline:     form.tagline.trim()     || null,
          description: form.description.trim() || null,
          usp:         form.usp.trim()         || null,
          ...(adminClientId ? { _clientId: adminClientId } : {}),
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('Content saved!');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="label">Hero Tagline</label>
        <input
          value={form.tagline}
          onChange={set('tagline')}
          className="input"
          placeholder="e.g. Fresh, Fast & Delicious — Order Now"
          maxLength={120}
        />
        <p className="text-xs text-slate-400 mt-1">
          Appears as the large headline in your website's hero section. Keep it short and punchy.
        </p>
      </div>

      <div>
        <label className="label">About / Description</label>
        <textarea
          value={form.description}
          onChange={set('description')}
          className="input resize-none"
          rows={3}
          placeholder="Describe what your business does and who it serves..."
        />
        <p className="text-xs text-slate-400 mt-1">
          Shown in the About section of your website. Also used by AI when generating creatives.
        </p>
      </div>

      <div>
        <label className="label">What Makes You Different (USP)</label>
        <input
          value={form.usp}
          onChange={set('usp')}
          className="input"
          placeholder="e.g. Only organic ingredients, 20+ years experience, same-day delivery"
          maxLength={200}
        />
        <p className="text-xs text-slate-400 mt-1">
          Shown as a highlight on your website and used in ad copy. Focus on your strongest differentiator.
        </p>
      </div>

      <button onClick={save} disabled={saving}
        className="btn-primary text-sm gap-2 disabled:opacity-60">
        {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
        Save Content
      </button>
    </div>
  );
}
