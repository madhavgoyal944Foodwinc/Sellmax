'use client';
import { useState } from 'react';
import { Save, Plus, Trash2, Star } from 'lucide-react';
import type { Testimonial } from '@/app/sites/[slug]/types';
import { useAdminClientId } from '@/lib/admin-client-context';

type Props = { initialTestimonials: Testimonial[] };

const EMPTY: Testimonial = { name: '', text: '', rating: 5, designation: '' };

export default function TestimonialsForm({ initialTestimonials }: Props) {
  const adminClientId = useAdminClientId();
  const [items,  setItems]  = useState<Testimonial[]>(initialTestimonials.length > 0 ? initialTestimonials : []);
  const [saving, setSaving] = useState(false);
  const [msg,    setMsg]    = useState<{ ok: boolean; text: string } | null>(null);

  function add() {
    if (items.length >= 5) return;
    setItems(prev => [...prev, { ...EMPTY }]);
  }

  function remove(i: number) {
    setItems(prev => prev.filter((_, idx) => idx !== i));
  }

  function update(i: number, field: keyof Testimonial, value: string | number) {
    setItems(prev => prev.map((t, idx) => idx === i ? { ...t, [field]: value } : t));
  }

  async function save() {
    const valid = items.filter(t => t.name.trim() && t.text.trim());
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/client/website', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: { testimonials: valid }, ...(adminClientId ? { _clientId: adminClientId } : {}) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Save failed');
      setMsg({ ok: true, text: `${valid.length} testimonial${valid.length !== 1 ? 's' : ''} published to your website.` });
    } catch (e: any) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">Add up to 5 customer reviews. Only name and review text are required.</p>
        <button onClick={add} disabled={items.length >= 5} className="btn-secondary text-xs">
          <Plus size={13} /> Add Review
        </button>
      </div>

      {items.length === 0 && (
        <div className="text-center py-8 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-xl">
          No testimonials yet. Click "Add Review" to get started.
        </div>
      )}

      <div className="space-y-4">
        {items.map((t, i) => (
          <div key={i} className="border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">Review #{i + 1}</span>
              <button onClick={() => remove(i)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                <Trash2 size={14} />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="label">Customer Name *</label>
                <input
                  className="input text-sm"
                  placeholder="e.g. Priya Sharma"
                  value={t.name}
                  onChange={e => update(i, 'name', e.target.value)}
                />
              </div>
              <div>
                <label className="label">Designation / Location</label>
                <input
                  className="input text-sm"
                  placeholder="e.g. Business Owner, Delhi"
                  value={t.designation ?? ''}
                  onChange={e => update(i, 'designation', e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="label">Review Text *</label>
              <textarea
                className="input text-sm resize-none"
                rows={2}
                placeholder="What did they say about your business?"
                value={t.text}
                onChange={e => update(i, 'text', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => update(i, 'rating', star)}
                    className={`p-0.5 transition-colors ${star <= t.rating ? 'text-amber-400' : 'text-slate-300'}`}
                  >
                    <Star size={18} fill={star <= t.rating ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {items.length > 0 && (
        <div className="flex justify-end">
          <button className="btn-primary" onClick={save} disabled={saving}>
            <Save size={15} />
            {saving ? 'Saving…' : 'Save Testimonials'}
          </button>
        </div>
      )}

      {msg && (
        <div className={`p-3 rounded-xl text-sm ${msg.ok ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {msg.text}
        </div>
      )}
    </div>
  );
}
