'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Plus, Trash2, Loader2, Globe, ExternalLink } from 'lucide-react';

const CATEGORIES = [
  { value: 'RESTAURANT',  label: 'Restaurant / Cafe' },
  { value: 'CLOTHING',    label: 'Clothing Store' },
  { value: 'SALON_SPA',   label: 'Salon & Spa' },
  { value: 'JEWELLERY',   label: 'Jewellery Shop' },
  { value: 'REAL_ESTATE', label: 'Real Estate' },
  { value: 'COACHING',    label: 'Coaching / Education' },
  { value: 'CLINIC',      label: 'Clinic / Doctor' },
  { value: 'FURNITURE',   label: 'Furniture Store' },
  { value: 'ELECTRONICS', label: 'Electronics Shop' },
  { value: 'GYM_FITNESS', label: 'Gym & Fitness' },
  { value: 'PHARMACY',    label: 'Pharmacy' },
  { value: 'EVENTS',      label: 'Events & Catering' },
  { value: 'MANUFACTURER',label: 'Manufacturer' },
  { value: 'WHOLESALER',  label: 'Wholesaler' },
  { value: 'OTHER',       label: 'Other' },
];

type Product = { name: string; description: string; price: string };

export default function CreateWebsiteForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ siteUrl: string; clientId: string } | null>(null);

  const [form, setForm] = useState({
    businessName: '', category: 'RESTAURANT', ownerEmail: '', ownerName: '',
    phone: '', city: '', state: '', description: '', tagline: '', usp: '',
    primaryColor: '#0EA5E9',
  });
  const [products, setProducts] = useState<Product[]>([{ name: '', description: '', price: '' }]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  function addProduct() {
    if (products.length < 6) setProducts(p => [...p, { name: '', description: '', price: '' }]);
  }
  function removeProduct(i: number) { setProducts(p => p.filter((_, idx) => idx !== i)); }
  function setProduct(i: number, k: keyof Product, v: string) {
    setProducts(p => p.map((item, idx) => idx === i ? { ...item, [k]: v } : item));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/websites/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          products: products.filter(p => p.name.trim()),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to create website');
      setResult({ siteUrl: data.siteUrl, clientId: data.clientId });
      toast.success('Website created! Invite email sent.');
      router.refresh();
    } catch (err: any) {
      toast.error(err.message ?? 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <div className="card p-8 text-center max-w-lg mx-auto">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Website Created!</h2>
        <p className="text-slate-500 text-sm mb-6">The business owner has been sent an invite email with their login credentials.</p>
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 mb-6 text-left">
          <div className="text-xs font-bold text-primary-600 uppercase tracking-wide mb-1">Website URL</div>
          <a href={result.siteUrl} target="_blank" rel="noopener" className="text-primary-700 font-mono text-sm flex items-center gap-1 hover:underline">
            {result.siteUrl} <ExternalLink size={12} />
          </a>
        </div>
        <div className="flex gap-3 justify-center flex-wrap">
          <a href={`/admin/clients/${result.clientId}`} className="btn-primary text-sm gap-2">
            <Globe size={14} /> View Client
          </a>
          <button onClick={() => { setResult(null); setForm({ businessName: '', category: 'RESTAURANT', ownerEmail: '', ownerName: '', phone: '', city: '', state: '', description: '', tagline: '', usp: '', primaryColor: '#0EA5E9' }); setProducts([{ name: '', description: '', price: '' }]); }}
            className="btn-ghost text-sm">
            Create Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6 max-w-2xl">
      {/* Business Info */}
      <div className="card p-6 space-y-4">
        <h2 className="font-bold text-slate-900 border-b border-slate-100 pb-3">Business Information</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Business Name *</label>
            <input className="input" value={form.businessName} onChange={set('businessName')} placeholder="Ravi Electronics" required minLength={2} />
          </div>
          <div>
            <label className="label">Category *</label>
            <select className="input" value={form.category} onChange={set('category') as any} required>
              {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Phone *</label>
            <input className="input" value={form.phone} onChange={set('phone')} placeholder="9876543210" required minLength={10} />
          </div>
          <div>
            <label className="label">Brand Colour</label>
            <div className="flex items-center gap-3">
              <input type="color" value={form.primaryColor} onChange={set('primaryColor')} style={{ width: 44, height: 44, borderRadius: 10, border: 'none', cursor: 'pointer', padding: 2 }} />
              <input className="input" value={form.primaryColor} onChange={set('primaryColor')} placeholder="#0EA5E9" style={{ fontFamily: 'monospace' }} />
            </div>
          </div>
          <div>
            <label className="label">City *</label>
            <input className="input" value={form.city} onChange={set('city')} placeholder="Surat" required minLength={2} />
          </div>
          <div>
            <label className="label">State *</label>
            <input className="input" value={form.state} onChange={set('state')} placeholder="Gujarat" required minLength={2} />
          </div>
        </div>
        <div>
          <label className="label">Business Description * <span className="text-slate-400 font-normal">(used as AI context)</span></label>
          <textarea className="input" rows={3} value={form.description} onChange={set('description') as any} placeholder="Describe the business, what they sell, and who their customers are…" required minLength={10} />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Tagline <span className="text-slate-400 font-normal">(optional)</span></label>
            <input className="input" value={form.tagline} onChange={set('tagline')} placeholder="Quality you can trust" />
          </div>
          <div>
            <label className="label">USP <span className="text-slate-400 font-normal">(optional)</span></label>
            <input className="input" value={form.usp} onChange={set('usp')} placeholder="Unique selling point" />
          </div>
        </div>
      </div>

      {/* Owner Account */}
      <div className="card p-6 space-y-4">
        <h2 className="font-bold text-slate-900 border-b border-slate-100 pb-3">Owner Account <span className="text-sm text-slate-400 font-normal">— invite email will be sent</span></h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Owner's Name *</label>
            <input className="input" value={form.ownerName} onChange={set('ownerName')} placeholder="Ravi Sharma" required minLength={2} />
          </div>
          <div>
            <label className="label">Owner's Email *</label>
            <input type="email" className="input" value={form.ownerEmail} onChange={set('ownerEmail')} placeholder="ravi@example.com" required />
          </div>
        </div>
        <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5">
          ⚠️ A new GrowthMark account will be created for this email. The owner will receive their temporary password via email.
        </p>
      </div>

      {/* Products */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="font-bold text-slate-900">Products / Services <span className="text-sm text-slate-400 font-normal">(optional)</span></h2>
          {products.length < 6 && (
            <button type="button" onClick={addProduct} className="btn-ghost text-xs gap-1.5">
              <Plus size={13} /> Add Product
            </button>
          )}
        </div>
        {products.map((p, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_120px_32px] gap-3 items-start">
            <div>
              {i === 0 && <label className="label">Name</label>}
              <input className="input" value={p.name} onChange={e => setProduct(i, 'name', e.target.value)} placeholder="Product / service name" />
            </div>
            <div>
              {i === 0 && <label className="label">Description</label>}
              <input className="input" value={p.description} onChange={e => setProduct(i, 'description', e.target.value)} placeholder="Short description" />
            </div>
            <div>
              {i === 0 && <label className="label">Price (₹)</label>}
              <input className="input" value={p.price} onChange={e => setProduct(i, 'price', e.target.value)} placeholder="999" type="number" min="0" />
            </div>
            <div style={{ marginTop: i === 0 ? 22 : 0 }}>
              {products.length > 1 && (
                <button type="button" onClick={() => removeProduct(i)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <button type="submit" disabled={loading} className="btn-primary gap-2 w-full justify-center py-3 text-base">
        {loading ? <><Loader2 size={18} className="animate-spin" /> Creating Website…</> : '🌐 Create Website & Send Invite'}
      </button>
    </form>
  );
}
