'use client';
import { useState, useEffect } from 'react';
import { Tag, Plus, X, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';

type Coupon = {
  id:            string;
  code:          string;
  discountType:  'PERCENT' | 'FLAT';
  discountValue: number;
  minOrderValue: number;
  maxUses:       number | null;
  usedCount:     number;
  validUntil:    string | null;
  isActive:      boolean;
  createdAt:     string;
};

function fmtDiscount(c: Coupon) {
  return c.discountType === 'PERCENT'
    ? `${c.discountValue}% off`
    : `₹${(c.discountValue / 100).toLocaleString('en-IN')} off`;
}

function fmtDate(d: string | null) {
  if (!d) return 'No expiry';
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const [form, setForm]       = useState({
    code: '', discountType: 'PERCENT', discountValue: '', minOrderValue: '',
    maxUses: '', validUntil: '', isActive: true,
  });

  async function load() {
    setLoading(true);
    const res  = await fetch('/api/coupons');
    const data = await res.json();
    if (res.ok) setCoupons(data.coupons ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError('');
    const res = await fetch('/api/coupons', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code:          form.code.toUpperCase(),
        discountType:  form.discountType,
        discountValue: form.discountType === 'PERCENT'
          ? parseInt(form.discountValue)
          : Math.round(parseFloat(form.discountValue) * 100), // convert ₹ to paise
        minOrderValue: form.minOrderValue ? Math.round(parseFloat(form.minOrderValue) * 100) : 0,
        maxUses:       form.maxUses ? parseInt(form.maxUses) : null,
        validUntil:    form.validUntil || null,
        isActive:      form.isActive,
      }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? 'Failed'); }
    else { setShowAdd(false); setForm({ code: '', discountType: 'PERCENT', discountValue: '', minOrderValue: '', maxUses: '', validUntil: '', isActive: true }); await load(); }
    setSaving(false);
  }

  async function toggle(c: Coupon) {
    await fetch(`/api/coupons/${c.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    await load();
  }

  async function del(c: Coupon) {
    if (!confirm(`Delete coupon ${c.code}?`)) return;
    await fetch(`/api/coupons/${c.id}`, { method: 'DELETE' });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Discount Coupons</h1>
          <p className="text-slate-500 text-sm">Create coupon codes customers can apply at checkout.</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary text-sm gap-2"><Plus size={14} /> New Coupon</button>
      </div>

      <div className="card">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading…</div>
        ) : coupons.length === 0 ? (
          <div className="p-16 text-center">
            <Tag size={40} className="mx-auto text-slate-300 mb-4" />
            <h3 className="font-bold text-slate-700 mb-1">No coupons yet</h3>
            <p className="text-slate-400 text-sm mb-4">Create discount codes to run promotions on your website.</p>
            <button onClick={() => setShowAdd(true)} className="btn-primary text-sm">Create First Coupon</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="p-4 text-left font-semibold text-slate-600">Code</th>
                  <th className="p-4 text-left font-semibold text-slate-600">Discount</th>
                  <th className="p-4 text-left font-semibold text-slate-600">Min. Order</th>
                  <th className="p-4 text-left font-semibold text-slate-600">Uses</th>
                  <th className="p-4 text-left font-semibold text-slate-600">Expires</th>
                  <th className="p-4 text-left font-semibold text-slate-600">Status</th>
                  <th className="p-4 text-right font-semibold text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {coupons.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="p-4">
                      <code className="bg-slate-100 px-2 py-1 rounded text-sm font-bold tracking-wider">{c.code}</code>
                    </td>
                    <td className="p-4 font-semibold text-green-700">{fmtDiscount(c)}</td>
                    <td className="p-4 text-slate-600">{c.minOrderValue > 0 ? `₹${c.minOrderValue / 100}` : '—'}</td>
                    <td className="p-4">
                      <span className="text-slate-700">{c.usedCount}</span>
                      {c.maxUses !== null && <span className="text-slate-400"> / {c.maxUses}</span>}
                    </td>
                    <td className="p-4 text-slate-600">{fmtDate(c.validUntil)}</td>
                    <td className="p-4">
                      <span className={`badge text-xs ${c.isActive ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-500'}`}>
                        {c.isActive ? 'Active' : 'Paused'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => toggle(c)} title={c.isActive ? 'Pause' : 'Activate'} className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg">
                          {c.isActive ? <ToggleRight size={16} className="text-green-600" /> : <ToggleLeft size={16} />}
                        </button>
                        <button onClick={() => del(c)} className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create coupon modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">Create Coupon</h2>
              <button onClick={() => setShowAdd(false)}><X size={20} className="text-slate-400" /></button>
            </div>
            <form onSubmit={createCoupon} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Coupon Code *</label>
                <input
                  required value={form.code}
                  onChange={e => setForm(f=>({...f,code:e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'')}))}
                  className="input-field w-full text-sm font-mono tracking-widest uppercase"
                  placeholder="SAVE20"
                  maxLength={20}
                />
                <p className="text-xs text-slate-400 mt-1">Letters and numbers only. E.g. FLAT100, NEWUSER50</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Discount Type *</label>
                  <select value={form.discountType} onChange={e => setForm(f=>({...f,discountType:e.target.value}))} className="input-field w-full text-sm">
                    <option value="PERCENT">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">
                    {form.discountType === 'PERCENT' ? 'Percent off *' : 'Amount off (₹) *'}
                  </label>
                  <input
                    required type="number" value={form.discountValue}
                    onChange={e => setForm(f=>({...f,discountValue:e.target.value}))}
                    className="input-field w-full text-sm"
                    placeholder={form.discountType === 'PERCENT' ? '20' : '100'}
                    min={1} max={form.discountType === 'PERCENT' ? 100 : undefined}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Min. Order Value (₹)</label>
                  <input type="number" value={form.minOrderValue} onChange={e => setForm(f=>({...f,minOrderValue:e.target.value}))} className="input-field w-full text-sm" placeholder="0 = no minimum" min={0} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Max Uses</label>
                  <input type="number" value={form.maxUses} onChange={e => setForm(f=>({...f,maxUses:e.target.value}))} className="input-field w-full text-sm" placeholder="Unlimited" min={1} />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Expiry Date</label>
                <input type="date" value={form.validUntil} onChange={e => setForm(f=>({...f,validUntil:e.target.value}))} className="input-field w-full text-sm" />
              </div>

              {error && <div className="text-red-500 text-xs">{error}</div>}
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary flex-1 text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 text-sm">{saving ? 'Creating…' : 'Create Coupon'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
