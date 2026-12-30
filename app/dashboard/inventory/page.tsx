'use client';
import { useState, useEffect, useCallback } from 'react';
import { Package, AlertTriangle, CheckCircle2, Loader2, Edit2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

type Product = {
  id: string;
  name: string;
  price: string | null;
  imageUrl: string | null;
  isActive: boolean;
  stockQty: number | null;
  lowStockThreshold: number;
  category: string | null;
};

function stockStatus(p: Product): 'untracked' | 'ok' | 'low' | 'out' {
  if (p.stockQty === null) return 'untracked';
  if (p.stockQty === 0)   return 'out';
  if (p.stockQty <= p.lowStockThreshold) return 'low';
  return 'ok';
}

const STATUS_LABEL: Record<string, string> = {
  untracked: 'Not tracked',
  ok:        'In stock',
  low:       'Low stock',
  out:       'Out of stock',
};
const STATUS_STYLE: Record<string, string> = {
  untracked: 'bg-slate-100 text-slate-500',
  ok:        'bg-green-50 text-green-700 border-green-200',
  low:       'bg-amber-50 text-amber-700 border-amber-200',
  out:       'bg-red-50 text-red-600 border-red-200',
};

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [editing,  setEditing]  = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ stockQty: '', lowStockThreshold: '5' });
  const [saving,   setSaving]   = useState(false);
  const [filter,   setFilter]   = useState<'all' | 'low' | 'out' | 'untracked'>('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch('/api/products');
      const data = await res.json();
      setProducts(data.products ?? []);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function startEdit(p: Product) {
    setEditing(p.id);
    setEditForm({
      stockQty:          p.stockQty !== null ? String(p.stockQty) : '',
      lowStockThreshold: String(p.lowStockThreshold),
    });
  }

  async function saveStock(id: string) {
    setSaving(true);
    try {
      const stockQty = editForm.stockQty === '' ? null : parseInt(editForm.stockQty);
      const res = await fetch(`/api/products/${id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          stockQty,
          lowStockThreshold: parseInt(editForm.lowStockThreshold) || 5,
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProducts(ps => ps.map(p => p.id === id ? { ...p, ...data.product } : p));
      setEditing(null);
      toast.success('Stock updated');
    } catch {
      toast.error('Failed to update stock');
    } finally {
      setSaving(false);
    }
  }

  const filtered = products.filter(p => {
    if (filter === 'all') return true;
    return stockStatus(p) === filter;
  });

  const counts = {
    all:       products.length,
    low:       products.filter(p => stockStatus(p) === 'low').length,
    out:       products.filter(p => stockStatus(p) === 'out').length,
    untracked: products.filter(p => stockStatus(p) === 'untracked').length,
  };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventory</h1>
          <p className="text-slate-500 text-sm mt-0.5">Track stock levels for your products.</p>
        </div>
      </div>

      {/* Alert bar */}
      {counts.out > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
          <XCircle size={20} className="text-red-600 flex-shrink-0" />
          <div>
            <div className="font-bold text-red-800">{counts.out} product{counts.out !== 1 ? 's' : ''} out of stock</div>
            <div className="text-red-600 text-xs mt-0.5">These items are unavailable — restock or mark inactive.</div>
          </div>
        </div>
      )}
      {counts.low > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <AlertTriangle size={20} className="text-amber-600 flex-shrink-0" />
          <div>
            <div className="font-bold text-amber-800">{counts.low} product{counts.low !== 1 ? 's' : ''} running low</div>
            <div className="text-amber-600 text-xs mt-0.5">Stock is at or below the alert threshold. Time to restock!</div>
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'low', 'out', 'untracked'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all
              ${filter === f ? 'bg-primary-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-primary-300'}`}>
            {f === 'all' ? `All (${counts.all})` :
             f === 'low' ? `Low Stock (${counts.low})` :
             f === 'out' ? `Out of Stock (${counts.out})` :
             `Untracked (${counts.untracked})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-primary-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <Package size={40} className="mx-auto mb-4 text-slate-300" />
          <div className="text-slate-600 font-semibold text-lg">
            {filter === 'all' ? 'No products yet' : `No ${filter.replace('_', ' ')} products`}
          </div>
          <p className="text-slate-400 text-sm mt-1">
            {filter === 'all'
              ? 'Add products from the Settings page.'
              : 'All products in this category are accounted for.'}
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide">Product</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Price</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="text-right px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide">Stock Qty</th>
                <th className="text-right px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide hidden md:table-cell">Alert At</th>
                <th className="px-4 py-3 w-20" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(p => {
                const st = stockStatus(p);
                return (
                  <tr key={p.id} className={`group hover:bg-slate-50/50 transition-colors
                    ${st === 'out' ? 'bg-red-50/20' : st === 'low' ? 'bg-amber-50/20' : ''}`}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt="" className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                            <Package size={16} className="text-slate-300" />
                          </div>
                        )}
                        <span className="font-medium text-slate-900">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500 hidden sm:table-cell">
                      {p.price ? `₹${parseFloat(p.price).toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold border rounded-full px-2.5 py-1 ${STATUS_STYLE[st]}`}>
                        {STATUS_LABEL[st]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {editing === p.id ? (
                        <input
                          type="number" min="0"
                          value={editForm.stockQty}
                          onChange={e => setEditForm(f => ({ ...f, stockQty: e.target.value }))}
                          placeholder="Enter qty"
                          className="w-24 text-right border border-primary-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                        />
                      ) : (
                        <span className={`font-bold ${st === 'out' ? 'text-red-600' : st === 'low' ? 'text-amber-600' : 'text-slate-900'}`}>
                          {p.stockQty !== null ? p.stockQty : <span className="text-slate-300 font-normal">—</span>}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right hidden md:table-cell">
                      {editing === p.id ? (
                        <input
                          type="number" min="0"
                          value={editForm.lowStockThreshold}
                          onChange={e => setEditForm(f => ({ ...f, lowStockThreshold: e.target.value }))}
                          className="w-16 text-right border border-slate-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                        />
                      ) : (
                        <span className="text-slate-400 text-xs">{p.lowStockThreshold}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {editing === p.id ? (
                        <div className="flex gap-1.5 justify-end">
                          <button onClick={() => saveStock(p.id)} disabled={saving}
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                            {saving ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                          </button>
                          <button onClick={() => setEditing(null)}
                            className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors">
                            <XCircle size={14} />
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => startEdit(p)}
                          className="p-1.5 text-slate-300 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                          <Edit2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-slate-400 text-center">
        Set qty to blank to disable tracking for a product. You'll get daily email alerts when stock runs low.
      </p>
    </div>
  );
}
