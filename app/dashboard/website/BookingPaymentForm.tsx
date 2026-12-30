'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';

type Mode = 'NONE' | 'ADVANCE' | 'FULL';

type Props = {
  initialMode:   Mode;
  initialAmount: number; // paise
};

const MODES: { value: Mode; label: string; desc: string }[] = [
  { value: 'NONE',    label: 'No advance payment',    desc: 'Bookings are free; you confirm manually.' },
  { value: 'ADVANCE', label: 'Advance deposit',       desc: 'Collect a fixed advance to block the slot.' },
  { value: 'FULL',    label: 'Full payment at booking', desc: 'Collect the full service fee upfront.' },
];

export default function BookingPaymentForm({ initialMode, initialAmount }: Props) {
  const [mode,    setMode]    = useState<Mode>(initialMode);
  const [amount,  setAmount]  = useState(initialAmount > 0 ? String(initialAmount / 100) : '');
  const [saving,  setSaving]  = useState(false);

  async function save() {
    setSaving(true);
    const paise = amount ? Math.round(parseFloat(amount) * 100) : 0;
    const res = await fetch('/api/client/website', {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingPaymentMode: mode, bookingAdvanceAmount: paise }),
    });
    if (res.ok) toast.success('Booking payment settings saved!');
    else        toast.error('Failed to save settings');
    setSaving(false);
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {MODES.map(m => (
          <button
            key={m.value}
            onClick={() => setMode(m.value)}
            className={`text-left p-4 rounded-xl border-2 transition-all ${mode === m.value ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'}`}
          >
            <div className={`text-sm font-bold mb-1 ${mode === m.value ? 'text-primary-700' : 'text-slate-700'}`}>{m.label}</div>
            <div className="text-xs text-slate-500">{m.desc}</div>
          </button>
        ))}
      </div>

      {mode !== 'NONE' && (
        <div className="flex items-center gap-3 mt-2">
          <label className="text-sm font-semibold text-slate-600 whitespace-nowrap">
            {mode === 'ADVANCE' ? 'Advance amount (₹)' : 'Full service price (₹)'}
          </label>
          <input
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="e.g. 200"
            min={1}
            className="input-field w-32 text-sm"
          />
          <span className="text-xs text-slate-400">Customers will pay this at booking time</span>
        </div>
      )}

      {mode !== 'NONE' && !amount && (
        <p className="text-xs text-amber-600">Enter an amount to enable payment collection.</p>
      )}

      <button onClick={save} disabled={saving || (mode !== 'NONE' && !amount)} className="btn-primary text-sm">
        {saving ? 'Saving…' : 'Save Payment Settings'}
      </button>
    </div>
  );
}
