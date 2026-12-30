'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Globe, CheckCircle2, Loader2, Copy, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

type Props = {
  currentDomain: string | null;
  subdomain:     string | null;
};

export default function CustomDomainForm({ currentDomain, subdomain }: Props) {
  const router    = useRouter();
  const appDomain = process.env.NEXT_PUBLIC_PLATFORM_DOMAIN ?? 'growthmark.in';

  const [domain,  setDomain]  = useState(currentDomain ?? '');
  const [saving,  setSaving]  = useState(false);
  const [showDns, setShowDns] = useState(!!currentDomain);

  const cnameTarget = subdomain ? `${subdomain}.${appDomain}` : appDomain;

  function cleanDomain(raw: string) {
    return raw.trim().toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/$/, '');
  }

  async function save() {
    const d = cleanDomain(domain);
    if (!d) return;
    setSaving(true);
    try {
      const res = await fetch('/api/client/website', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ customDomain: d }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to save domain');
      setDomain(d);
      setShowDns(true);
      toast.success('Custom domain saved!');
      router.refresh();
    } catch (err: any) {
      toast.error(err.message ?? 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function removeDomain() {
    setSaving(true);
    try {
      const res = await fetch('/api/client/website', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ customDomain: null }),
      });
      if (!res.ok) throw new Error('Failed to remove domain');
      setDomain('');
      setShowDns(false);
      toast.success('Custom domain removed');
      router.refresh();
    } catch (err: any) {
      toast.error(err.message ?? 'Remove failed');
    } finally {
      setSaving(false);
    }
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text);
    toast.success('Copied!');
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="label">Your Custom Domain</label>
        <div className="flex gap-3">
          <input
            value={domain}
            onChange={e => setDomain(e.target.value)}
            placeholder="www.yourbusiness.in"
            className="input flex-1"
            onKeyDown={e => e.key === 'Enter' && save()}
          />
          <button
            onClick={save}
            disabled={saving || !domain.trim()}
            className="btn-primary flex-shrink-0 disabled:opacity-60 gap-2">
            {saving && <Loader2 size={14} className="animate-spin" />}
            {saving ? 'Saving…' : currentDomain ? 'Update' : 'Save'}
          </button>
          {currentDomain && (
            <button
              onClick={removeDomain}
              disabled={saving}
              className="px-3 py-2 text-sm border border-red-200 text-red-600 rounded-xl hover:bg-red-50 transition-colors disabled:opacity-60">
              Remove
            </button>
          )}
        </div>
        <p className="text-xs text-slate-400 mt-1.5">
          Enter your domain without http:// — e.g. <code className="bg-slate-100 px-1 rounded">www.yourbusiness.in</code>
        </p>
      </div>

      {showDns && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-2">
            <Globe size={16} className="text-amber-600 flex-shrink-0" />
            <span className="text-amber-800 font-semibold text-sm">DNS Setup Required</span>
          </div>
          <p className="text-amber-700 text-xs leading-relaxed">
            Add the following DNS record in your domain registrar (GoDaddy, BigRock, Namecheap, Cloudflare, etc.):
          </p>

          <div className="bg-white rounded-lg border border-amber-200 overflow-hidden text-xs">
            <div className="grid grid-cols-3 gap-px bg-amber-100">
              {['Type', 'Name / Host', 'Value / Points To'].map(h => (
                <div key={h} className="bg-amber-50 px-3 py-2 font-semibold text-amber-800 uppercase text-xs tracking-wide">{h}</div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-px bg-amber-100">
              <div className="bg-white px-3 py-2.5">
                <code className="font-mono font-bold">CNAME</code>
              </div>
              <div className="bg-white px-3 py-2.5">
                <code className="font-mono">{domain.startsWith('www.') ? 'www' : '@'}</code>
              </div>
              <div className="bg-white px-3 py-2.5 flex items-center gap-1.5">
                <code className="font-mono text-primary-700 truncate">{cnameTarget}</code>
                <button onClick={() => copy(cnameTarget)}
                  className="text-slate-400 hover:text-primary-600 flex-shrink-0 p-0.5 rounded">
                  <Copy size={12} />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs text-amber-700 bg-amber-100/60 rounded-lg p-3">
            <AlertCircle size={14} className="flex-shrink-0 mt-0.5 text-amber-500" />
            <span>DNS changes can take up to <strong>24–48 hours</strong> to propagate globally. After that, your website will be live at <strong>{domain || 'your domain'}</strong>.</span>
          </div>

          <div className="flex items-start gap-2 text-xs text-green-700 bg-green-50 rounded-lg p-3">
            <CheckCircle2 size={14} className="flex-shrink-0 mt-0.5 text-green-500" />
            <span>SSL/HTTPS is handled automatically — no extra setup needed.</span>
          </div>
        </div>
      )}
    </div>
  );
}
