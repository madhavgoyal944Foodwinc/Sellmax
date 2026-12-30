'use client';
import { useState, useEffect } from 'react';
import { Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

type Settings = {
  supportPhone:  string;
  supportEmail:  string;
  cashfreeLive:  string; // stored as "true"/"false"
  metaPixelId:   string;
  googleTagId:   string;
};

const DEFAULTS: Settings = {
  supportPhone: '+91 9999999999',
  supportEmail: 'support@growthmark.in',
  cashfreeLive: 'false',
  metaPixelId:  '',
  googleTagId:  '',
};

export default function AdminSettingsPage() {
  const [form,    setForm]    = useState<Settings>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(r => r.json())
      .then(d => { setForm({ ...DEFAULTS, ...d.settings }); })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Save failed');
      toast.success('Settings saved');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 size={28} className="animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 font-display">Platform Settings</h1>
        <p className="text-slate-500 text-sm">Global configuration for the GrowthMark platform. Changes are saved to the database.</p>
      </div>

      <form onSubmit={save} className="space-y-4">
        {/* Support */}
        <div className="card p-5 space-y-4">
          <h2 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Support Contact</h2>
          <div>
            <label className="label">Support Phone</label>
            <input className="input" value={form.supportPhone}
              onChange={e => setForm(f => ({ ...f, supportPhone: e.target.value }))} />
          </div>
          <div>
            <label className="label">Support Email</label>
            <input type="email" className="input" value={form.supportEmail}
              onChange={e => setForm(f => ({ ...f, supportEmail: e.target.value }))} />
          </div>
        </div>

        {/* Payment */}
        <div className="card p-5 space-y-4">
          <h2 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Payment Gateway</h2>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-slate-900 text-sm">Cashfree Live Mode</div>
              <div className="text-slate-400 text-xs mt-0.5">
                {form.cashfreeLive === 'true'
                  ? '⚠️ LIVE payments are active — real money will be charged'
                  : '✓ Sandbox mode — test payments only'}
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox"
                checked={form.cashfreeLive === 'true'}
                onChange={e => setForm(f => ({ ...f, cashfreeLive: e.target.checked ? 'true' : 'false' }))}
                className="sr-only peer" />
              <div className="w-11 h-6 bg-slate-200 peer-checked:bg-primary-600 rounded-full transition-colors" />
              <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform peer-checked:translate-x-5" />
            </label>
          </div>
          {form.cashfreeLive === 'true' && (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              Make sure CASHFREE_APP_ID and CASHFREE_SECRET_KEY in your .env.local are production keys.
            </p>
          )}
        </div>

        {/* Analytics */}
        <div className="card p-5 space-y-4">
          <h2 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Analytics Integrations</h2>
          <div>
            <label className="label">Meta Pixel ID</label>
            <input className="input" value={form.metaPixelId}
              onChange={e => setForm(f => ({ ...f, metaPixelId: e.target.value }))}
              placeholder="1234567890123456" />
            <p className="text-xs text-slate-400 mt-1">Applied to all client websites for conversion tracking.</p>
          </div>
          <div>
            <label className="label">Google Tag Manager ID</label>
            <input className="input" value={form.googleTagId}
              onChange={e => setForm(f => ({ ...f, googleTagId: e.target.value }))}
              placeholder="GTM-XXXXXXX" />
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary gap-2 disabled:opacity-60">
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
