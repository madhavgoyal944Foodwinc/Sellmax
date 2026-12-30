'use client';
import { useState, useEffect, useRef } from 'react';
import { Save, Loader2, Plus, Pencil, Trash2, Package, Upload, Image as ImageIcon, Lock, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
};

type ProductModalState = {
  open: boolean;
  editing: Product | null;
  name: string;
  description: string;
  price: string;
  imageUrl: string | null;
};

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    businessName: '', phone: '', whatsappNumber: '', city: '', state: '',
    address: '', gstNumber: '', description: '', tagline: '',
    targetAudience: '', usp: '', competitors: '',
    primaryColor: '#0EA5E9', secondaryColor: '#F59E0B',
    logoUrl: '', googleMapsUrl: '',
  });

  const [logoUploading, setLogoUploading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [productModal, setProductModal] = useState<ProductModalState>({
    open: false, editing: null, name: '', description: '', price: '', imageUrl: null,
  });
  const [savingProduct, setSavingProduct]   = useState(false);
  const [deletingId,    setDeletingId]      = useState<string | null>(null);
  // per-product image upload state: { [productId]: boolean }
  const [imgUploading,  setImgUploading]    = useState<Record<string, boolean>>({});
  const modalImgInputRef = useRef<HTMLInputElement>(null);

  // Change-password form state
  const [pwForm,   setPwForm]   = useState({ current: '', newPw: '', confirm: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [showPw,   setShowPw]   = useState({ current: false, newPw: false, confirm: false });

  useEffect(() => {
    Promise.all([
      fetch('/api/client/profile').then(r => r.json()),
      fetch('/api/products').then(r => r.json()),
    ]).then(([profileData, productsData]) => {
      const c = profileData.client;
      if (c) setForm({
        businessName:   c.businessName ?? '',
        phone:          c.phone ?? '',
        whatsappNumber: c.whatsappNumber ?? '',
        city:           c.city ?? '',
        state:          c.state ?? '',
        address:        c.address ?? '',
        gstNumber:      c.gstNumber ?? '',
        description:    c.description ?? '',
        tagline:        c.tagline ?? '',
        targetAudience: c.targetAudience ?? '',
        usp:            c.usp ?? '',
        competitors:    c.competitors ?? '',
        primaryColor:   c.brandColors?.primary ?? '#0EA5E9',
        secondaryColor: c.brandColors?.secondary ?? '#F59E0B',
        logoUrl:        c.logoUrl ?? '',
        googleMapsUrl:  c.googleMapsUrl ?? '',
      });
      setProducts(productsData.products ?? []);
      setLoading(false);
    }).catch(() => {
      toast.error('Failed to load settings');
      setLoading(false);
    });
  }, []);

  async function save() {
    setSaving(true);
    try {
      const res = await fetch('/api/client/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          brandColors: { primary: form.primaryColor, secondary: form.secondaryColor },
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('Settings saved!');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/client/logo', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Upload failed');
      setForm(f => ({ ...f, logoUrl: data.logoUrl }));
      toast.success('Logo uploaded!');
    } catch (err: any) {
      toast.error(err.message ?? 'Upload failed');
    } finally {
      setLogoUploading(false);
      e.target.value = '';
    }
  }

  async function handleProductImageUpload(productId: string, file: File) {
    setImgUploading(m => ({ ...m, [productId]: true }));
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`/api/products/${productId}/image`, { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Upload failed');
      // update product in list
      setProducts(ps => ps.map(p => p.id === productId ? { ...p, imageUrl: data.imageUrl } : p));
      // update modal if it's open for this product
      setProductModal(m =>
        m.editing?.id === productId
          ? { ...m, imageUrl: data.imageUrl, editing: { ...m.editing!, imageUrl: data.imageUrl } }
          : m
      );
      toast.success('Product image uploaded!');
    } catch (err: any) {
      toast.error(err.message ?? 'Upload failed');
    } finally {
      setImgUploading(m => ({ ...m, [productId]: false }));
    }
  }

  function openAddProduct() {
    setProductModal({ open: true, editing: null, name: '', description: '', price: '', imageUrl: null });
  }

  function openEditProduct(p: Product) {
    setProductModal({
      open: true, editing: p,
      name:        p.name,
      description: p.description ?? '',
      price:       p.price ? String(p.price) : '',
      imageUrl:    p.imageUrl,
    });
  }

  async function saveProduct() {
    if (!productModal.name.trim()) return;
    setSavingProduct(true);
    try {
      const isEdit = !!productModal.editing;
      const url    = isEdit ? `/api/products/${productModal.editing!.id}` : '/api/products';
      const method = isEdit ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:        productModal.name.trim(),
          description: productModal.description.trim() || null,
          price:       productModal.price || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed');
      if (isEdit) {
        setProducts(ps => ps.map(p => p.id === productModal.editing!.id ? data.product : p));
      } else {
        setProducts(ps => [...ps, data.product]);
      }
      toast.success(isEdit ? 'Product updated' : 'Product added');
      setProductModal({ open: false, editing: null, name: '', description: '', price: '', imageUrl: null });
    } catch (err: any) {
      toast.error(err.message ?? 'Save failed');
    } finally {
      setSavingProduct(false);
    }
  }

  async function deleteProduct(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setProducts(ps => ps.filter(p => p.id !== id));
      toast.success('Product removed');
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeletingId(null);
    }
  }

  async function changePassword() {
    if (!pwForm.current)                     { toast.error('Enter your current password'); return; }
    if (pwForm.newPw.length < 8)             { toast.error('New password must be at least 8 characters'); return; }
    if (pwForm.newPw !== pwForm.confirm)     { toast.error('Passwords do not match'); return; }
    setPwSaving(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: pwForm.current, newPassword: pwForm.newPw }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed');
      toast.success('Password changed successfully!');
      setPwForm({ current: '', newPw: '', confirm: '' });
    } catch (err: any) {
      toast.error(err.message ?? 'Failed to change password');
    } finally {
      setPwSaving(false);
    }
  }

  if (loading) return <div className="skeleton h-96 rounded-2xl" />;

  const F = ({ label, name, type = 'text', placeholder = '', rows = 0 }: any) => (
    <div>
      <label className="label">{label}</label>
      {rows ? (
        <textarea value={(form as any)[name]} onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}
          className="input resize-none" rows={rows} placeholder={placeholder} />
      ) : (
        <input type={type} value={(form as any)[name]}
          onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}
          className="input" placeholder={placeholder} />
      )}
    </div>
  );

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <button onClick={save} disabled={saving}
          className="btn-primary text-sm gap-2 disabled:opacity-60">
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          Save Changes
        </button>
      </div>

      {/* Business Information */}
      <div className="card p-5 space-y-5">
        <h2 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">Business Information</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2"><F label="Business Name" name="businessName" placeholder="Your Business Name" /></div>
          <F label="Phone" name="phone" placeholder="9876543210" />
          <F label="WhatsApp Number" name="whatsappNumber" placeholder="9876543210" />
          <F label="City" name="city" placeholder="Nashik" />
          <F label="State" name="state" placeholder="Maharashtra" />
          <div className="col-span-2"><F label="Address" name="address" placeholder="Full business address" /></div>
          <F label="GST Number (optional)" name="gstNumber" placeholder="27XXXXX1234X1Z5" />
          <div className="col-span-2">
            <F label="Google Maps URL (for review requests)" name="googleMapsUrl" placeholder="https://maps.google.com/..." />
          </div>
        </div>
      </div>

      {/* Brand Profile */}
      <div className="card p-5 space-y-5">
        <h2 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">Brand Profile (AI uses this)</h2>
        <F label="Business Description" name="description" rows={3} placeholder="Describe your business..." />
        <F label="Tagline" name="tagline" placeholder="Short, memorable tagline" />
        <F label="Target Audience" name="targetAudience" rows={2} placeholder="Who are your customers?" />
        <F label="Unique Selling Proposition" name="usp" placeholder="What makes you different?" />
        <F label="Competitors" name="competitors" placeholder="Main competitors in your area" />
      </div>

      {/* Business Logo */}
      <div className="card p-5 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">Business Logo</h2>
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-200 overflow-hidden flex items-center justify-center bg-slate-50 flex-shrink-0">
            {form.logoUrl ? (
              <img src={form.logoUrl} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="text-slate-300 text-3xl font-bold select-none">
                {form.businessName.charAt(0).toUpperCase() || 'L'}
              </span>
            )}
          </div>
          <div className="flex-1">
            <p className="text-slate-600 text-sm mb-2">Upload your business logo. It appears on your website and marketing creatives.</p>
            <label className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold cursor-pointer hover:bg-slate-50 transition-colors ${logoUploading ? 'opacity-60 cursor-not-allowed pointer-events-none' : ''}`}>
              {logoUploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              {logoUploading ? 'Uploading…' : 'Choose Image'}
              <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={logoUploading} />
            </label>
            <p className="text-slate-400 text-xs mt-1.5">PNG, JPG, WEBP · Max 5 MB</p>
          </div>
        </div>
      </div>

      {/* Brand Colours */}
      <div className="card p-5 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">Brand Colours</h2>
        <div className="flex gap-6">
          {[
            { key: 'primaryColor',   label: 'Primary Colour' },
            { key: 'secondaryColor', label: 'Secondary Colour' },
          ].map(({ key, label }) => (
            <div key={key} className="flex items-center gap-3">
              <input type="color" value={(form as any)[key]}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                className="w-10 h-10 rounded-lg cursor-pointer border border-slate-300" />
              <div>
                <div className="label text-xs">{label}</div>
                <div className="text-xs text-slate-400">{(form as any)[key]}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Change Password */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <Lock size={16} className="text-slate-500 flex-shrink-0" />
          <h2 className="font-bold text-slate-900 text-sm">Change Password</h2>
        </div>
        <div className="space-y-3">
          {([
            { key: 'current', label: 'Current Password',  placeholder: 'Your current password' },
            { key: 'newPw',   label: 'New Password',      placeholder: 'At least 8 characters' },
            { key: 'confirm', label: 'Confirm New Password', placeholder: 'Re-enter new password' },
          ] as const).map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="label">{label}</label>
              <div className="relative">
                <input
                  type={showPw[key] ? 'text' : 'password'}
                  value={pwForm[key]}
                  onChange={e => setPwForm(f => ({ ...f, [key]: e.target.value }))}
                  className="input pr-10"
                  placeholder={placeholder}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(s => ({ ...s, [key]: !s[key] }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw[key] ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={changePassword}
          disabled={pwSaving || !pwForm.current || !pwForm.newPw || !pwForm.confirm}
          className="btn-primary text-sm gap-2 disabled:opacity-60">
          {pwSaving ? <Loader2 size={14} className="animate-spin" /> : <Lock size={14} />}
          Change Password
        </button>
      </div>

      {/* Products & Services */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="font-bold text-slate-900 text-sm">Products & Services</h2>
            <p className="text-xs text-slate-400 mt-0.5">These appear on your website and in AI-generated creatives.</p>
          </div>
          <button onClick={openAddProduct} className="btn-primary text-xs py-1.5 px-3 gap-1">
            <Plus size={12} /> Add Product
          </button>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-6">
            <Package size={28} className="mx-auto text-slate-200 mb-2" />
            <p className="text-slate-400 text-sm">No products yet.</p>
            <p className="text-slate-400 text-xs">Add your products or services — they'll show up on your website.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {products.map(p => (
              <div key={p.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                {/* Product image thumbnail — click to upload */}
                <label className="relative flex-shrink-0 w-14 h-14 rounded-xl overflow-hidden bg-white border border-slate-200 cursor-pointer group/img" title="Click to upload product image">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100">
                      <ImageIcon size={18} className="text-slate-300" />
                    </div>
                  )}
                  {/* hover overlay */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                    {imgUploading[p.id]
                      ? <Loader2 size={14} className="text-white animate-spin" />
                      : <Upload size={14} className="text-white" />}
                  </div>
                  <input
                    type="file" accept="image/*" className="hidden"
                    disabled={!!imgUploading[p.id]}
                    onChange={e => { if (e.target.files?.[0]) handleProductImageUpload(p.id, e.target.files[0]); e.target.value = ''; }}
                  />
                </label>

                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-900 text-sm truncate">{p.name}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    {p.price && (
                      <span className="text-primary-600 text-xs font-semibold">
                        ₹{Number(p.price).toLocaleString('en-IN')}
                      </span>
                    )}
                    {p.description && (
                      <span className="text-slate-400 text-xs truncate">{p.description}</span>
                    )}
                  </div>
                </div>

                <div className="flex gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEditProduct(p)}
                    className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Edit">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => deleteProduct(p.id)} disabled={deletingId === p.id}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                    {deletingId === p.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-slate-400">
          💡 Hover over a product image thumbnail to upload a photo. Square images (1:1) work best.
        </p>
      </div>

      {/* Product add/edit modal */}
      {productModal.open && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {productModal.editing ? 'Edit Product' : 'Add Product'}
            </h3>

            <div className="space-y-3">
              {/* Image upload — only shown when editing an existing product */}
              {productModal.editing && (
                <div>
                  <label className="label">Product Image</label>
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0">
                      {productModal.imageUrl ? (
                        <img src={productModal.imageUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon size={22} className="text-slate-300" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <label className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold cursor-pointer hover:bg-slate-50 transition-colors ${imgUploading[productModal.editing.id] ? 'opacity-60 pointer-events-none' : ''}`}>
                        {imgUploading[productModal.editing.id]
                          ? <><Loader2 size={13} className="animate-spin" /> Uploading…</>
                          : <><Upload size={13} /> Upload Image</>}
                        <input
                          ref={modalImgInputRef}
                          type="file" accept="image/*" className="hidden"
                          disabled={!!imgUploading[productModal.editing.id]}
                          onChange={e => { if (e.target.files?.[0]) handleProductImageUpload(productModal.editing!.id, e.target.files[0]); e.target.value = ''; }}
                        />
                      </label>
                      <p className="text-slate-400 text-xs mt-1">JPG, PNG · Max 5 MB</p>
                    </div>
                  </div>
                </div>
              )}

              {!productModal.editing && (
                <div className="bg-slate-50 rounded-xl px-4 py-3 text-xs text-slate-500">
                  💡 You can add a product image after saving.
                </div>
              )}

              <div>
                <label className="label">Name *</label>
                <input
                  value={productModal.name}
                  onChange={e => setProductModal(m => ({ ...m, name: e.target.value }))}
                  className="input" placeholder="e.g. Men's Shirt, Web Design Package"
                  autoFocus
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  value={productModal.description}
                  onChange={e => setProductModal(m => ({ ...m, description: e.target.value }))}
                  className="input resize-none" rows={2}
                  placeholder="Short description..."
                />
              </div>
              <div>
                <label className="label">Price (₹)</label>
                <input
                  type="number" min="0" step="0.01"
                  value={productModal.price}
                  onChange={e => setProductModal(m => ({ ...m, price: e.target.value }))}
                  className="input" placeholder="Leave blank if price varies"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setProductModal(m => ({ ...m, open: false }))}
                className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button
                onClick={saveProduct}
                disabled={!productModal.name.trim() || savingProduct}
                className="flex-1 btn-primary justify-center disabled:opacity-60">
                {savingProduct && <Loader2 size={14} className="animate-spin" />}
                {productModal.editing ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
