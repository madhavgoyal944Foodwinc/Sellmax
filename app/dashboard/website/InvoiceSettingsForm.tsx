'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';

const GST_RATES = [
  { value: 0,  label: 'No GST (0%)' },
  { value: 5,  label: 'GST 5%' },
  { value: 12, label: 'GST 12%' },
  { value: 18, label: 'GST 18%' },
  { value: 28, label: 'GST 28%' },
];

type Props = { initialGstPercent: number };

export default function InvoiceSettingsForm({ initialGstPercent }: Props) {
  const [gst, setGst]       = useState(initialGstPercent);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const res = await fetch('/api/client/website', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: { invoiceGstPercent: gst } }),
    });
    if (res.ok) toast.success('Invoice settings saved!');
    else        toast.error('Failed to save');
    setSaving(false);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4 flex-wrap">
        <label className="text-sm font-semibold text-slate-600">GST Rate on Invoices</label>
        <select value={gst} onChange={e => setGst(Number(e.target.value))} className="input-field text-sm w-44">
          {GST_RATES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
      </div>
      {gst > 0 && (
        <p className="text-xs text-slate-500">
          GST will appear as CGST {gst / 2}% + SGST {gst / 2}% on all invoices.
          Ensure your GSTIN is set in <a href="/dashboard/settings" className="text-primary-600 underline">Business Settings</a>.
        </p>
      )}
      <button onClick={save} disabled={saving} className="btn-primary text-sm">
        {saving ? 'Saving…' : 'Save Invoice Settings'}
      </button>
    </div>
  );
}
