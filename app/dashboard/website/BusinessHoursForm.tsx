'use client';
import { useState } from 'react';
import { Save, Clock } from 'lucide-react';
import type { BusinessHours } from '@/app/sites/[slug]/types';
import { useAdminClientId } from '@/lib/admin-client-context';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DEFAULT_HOURS: BusinessHours = Object.fromEntries(
  DAYS.map(d => [d, { open: '09:00', close: '18:00', closed: d === 'Sunday' }])
);

type Props = { initialHours: BusinessHours | null };

export default function BusinessHoursForm({ initialHours }: Props) {
  const adminClientId = useAdminClientId();
  const [hours,  setHours]  = useState<BusinessHours>(initialHours ?? DEFAULT_HOURS);
  const [saving, setSaving] = useState(false);
  const [msg,    setMsg]    = useState<{ ok: boolean; text: string } | null>(null);

  function update(day: string, field: 'open' | 'close' | 'closed', value: string | boolean) {
    setHours(prev => ({ ...prev, [day]: { ...prev[day], [field]: value } }));
  }

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/client/website', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: { businessHours: hours }, ...(adminClientId ? { _clientId: adminClientId } : {}) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Save failed');
      setMsg({ ok: true, text: 'Business hours updated on your website.' });
    } catch (e: any) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {DAYS.map(day => {
          const h = hours[day] ?? { open: '09:00', close: '18:00', closed: false };
          return (
            <div key={day} className="flex items-center gap-3 py-2 border-b border-slate-100 last:border-0">
              <div className="w-24 text-sm font-medium text-slate-700">{day.slice(0, 3)}</div>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={h.closed}
                  onChange={e => update(day, 'closed', e.target.checked)}
                  className="rounded border-slate-300 text-primary-600"
                />
                <span className="text-xs text-slate-500">Closed</span>
              </label>
              <div className={`flex items-center gap-2 flex-1 transition-opacity ${h.closed ? 'opacity-30 pointer-events-none' : ''}`}>
                <Clock size={13} className="text-slate-400" />
                <input
                  type="time"
                  value={h.open}
                  onChange={e => update(day, 'open', e.target.value)}
                  className="border border-slate-200 rounded-lg px-2 py-1 text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
                <span className="text-slate-400 text-sm">to</span>
                <input
                  type="time"
                  value={h.close}
                  onChange={e => update(day, 'close', e.target.value)}
                  className="border border-slate-200 rounded-lg px-2 py-1 text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-end pt-2">
        <button className="btn-primary" onClick={save} disabled={saving}>
          <Save size={15} />
          {saving ? 'Saving…' : 'Save Hours'}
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
