'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

type CartItem = {
  productId: string;
  name:      string;
  price:     number;
  imageUrl:  string | null;
  qty:       number;
};

function fmt(paise: number) {
  return '₹' + (paise / 100).toLocaleString('en-IN');
}

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const slug   = params.slug as string;

  const [items, setItems]   = useState<CartItem[]>([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [couponCode, setCouponCode]   = useState('');
  const [couponApplied, setCouponApplied] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [form, setForm]     = useState({
    customerName:  '',
    customerPhone: '',
    customerEmail: '',
    line1:  '',
    city:   '',
    state:  '',
    pincode: '',
    notes: '',
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`cart_${slug}`);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (parsed.length === 0) router.replace(`/sites/${slug}`);
        else setItems(parsed);
      } else {
        router.replace(`/sites/${slug}`);
      }
    } catch {
      router.replace(`/sites/${slug}`);
    }
  }, [slug, router]);

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = 0;
  const discount = couponApplied?.discount ?? 0;
  const total    = subtotal - discount + delivery;

  async function applyCoupon() {
    if (!couponCode.trim()) return;
    setCouponLoading(true); setCouponError(''); setCouponApplied(null);
    const res  = await fetch(`/api/sites/${slug}/verify-coupon`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: couponCode.toUpperCase(), orderTotal: subtotal }),
    });
    const data = await res.json();
    if (!res.ok) { setCouponError(data.error ?? 'Invalid coupon'); }
    else { setCouponApplied({ code: couponCode.toUpperCase(), discount: data.discountAmount }); }
    setCouponLoading(false);
  }

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/sites/${slug}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName:  form.customerName,
          customerPhone: form.customerPhone,
          customerEmail: form.customerEmail || undefined,
          address: {
            line1:   form.line1,
            city:    form.city,
            state:   form.state,
            pincode: form.pincode,
          },
          items: items.map(i => ({
            productId: i.productId,
            name:      i.name,
            price:     i.price,
            qty:       i.qty,
            imageUrl:  i.imageUrl,
          })),
          deliveryCharge: delivery,
          couponCode: couponApplied?.code,
          notes: form.notes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Failed to place order'); return; }

      // Clear cart
      localStorage.removeItem(`cart_${slug}`);

      // Redirect to Cashfree payment
      window.location.href = data.checkoutUrl;
    } catch (e: any) {
      setError(e.message ?? 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) return null;

  const inp = "width:100%;padding:11px 14px;border:1.5px solid #e2e8f0;border-radius:8px;font-size:14px;outline:none;";

  return (
    <div style={{ fontFamily: "'Inter',sans-serif", background: '#f8fafc', minHeight: '100vh', padding: '24px 16px' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '28px' }}>
          <a href={`/sites/${slug}`} style={{ color: '#64748b', fontSize: '14px', textDecoration: 'none' }}>← Back to Store</a>
          <h1 style={{ fontSize: '24px', fontWeight: '800', margin: '12px 0 4px', color: '#0f172a' }}>Checkout</h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,380px)', gap: '28px', alignItems: 'start' }}>
          {/* Left: Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Contact */}
            <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '700', margin: '0 0 16px', color: '#0f172a' }}>Contact Details</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '4px' }}>Full Name *</label>
                  <input required value={form.customerName} onChange={e => set('customerName', e.target.value)} placeholder="Ramesh Kumar" style={{ ...inp as any }} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '4px' }}>Phone *</label>
                  <input required value={form.customerPhone} onChange={e => set('customerPhone', e.target.value)} placeholder="9876543210" style={{ ...inp as any }} />
                </div>
              </div>
              <div style={{ marginTop: '12px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '4px' }}>Email (optional)</label>
                <input type="email" value={form.customerEmail} onChange={e => set('customerEmail', e.target.value)} placeholder="your@email.com" style={{ ...inp as any }} />
              </div>
            </div>

            {/* Address */}
            <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '700', margin: '0 0 16px', color: '#0f172a' }}>Delivery Address</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '4px' }}>Address Line *</label>
                  <input required value={form.line1} onChange={e => set('line1', e.target.value)} placeholder="House No., Street, Area" style={{ ...inp as any }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 120px', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '4px' }}>City *</label>
                    <input required value={form.city} onChange={e => set('city', e.target.value)} placeholder="Mumbai" style={{ ...inp as any }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '4px' }}>State *</label>
                    <input required value={form.state} onChange={e => set('state', e.target.value)} placeholder="Maharashtra" style={{ ...inp as any }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '4px' }}>Pincode *</label>
                    <input required value={form.pincode} onChange={e => set('pincode', e.target.value)} placeholder="400001" maxLength={6} style={{ ...inp as any }} />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '4px' }}>Order Notes (optional)</label>
                  <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any special instructions..." rows={2} style={{ ...inp as any, resize: 'none' }} />
                </div>
              </div>
            </div>

            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', padding: '12px', color: '#dc2626', fontSize: '14px' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{ background: loading ? '#6b7280' : '#16A34A', color: '#fff', border: 'none', borderRadius: '12px', padding: '16px', fontWeight: '800', fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer', width: '100%' }}
            >
              {loading ? 'Processing…' : `Pay ${fmt(total)} Securely →`}
            </button>
            <p style={{ color: '#94a3b8', fontSize: '12px', textAlign: 'center', margin: 0 }}>Secure payment powered by Cashfree · UPI, Cards, NetBanking accepted</p>
          </form>

          {/* Right: Order summary */}
          <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', position: 'sticky', top: '24px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '700', margin: '0 0 16px', color: '#0f172a' }}>Order Summary ({items.reduce((s,i)=>s+i.qty,0)} items)</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
              {items.map(item => (
                <div key={item.productId} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: '48px', height: '48px', background: '#f1f5f9', borderRadius: '6px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>🛍️</div>
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: '600' }}>{item.name}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Qty: {item.qty}</div>
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: '700' }}>{fmt(item.price * item.qty)}</div>
                </div>
              ))}
            </div>
            {/* Coupon */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  value={couponCode}
                  onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(''); setCouponApplied(null); }}
                  placeholder="Coupon code"
                  disabled={!!couponApplied}
                  style={{ flex: 1, padding: '9px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', fontFamily: 'monospace', letterSpacing: '1px' }}
                />
                <button
                  onClick={applyCoupon}
                  disabled={couponLoading || !!couponApplied || !couponCode.trim()}
                  style={{ padding: '9px 16px', background: couponApplied ? '#16A34A' : '#1e293b', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', whiteSpace: 'nowrap' }}
                >
                  {couponLoading ? '…' : couponApplied ? '✓ Applied' : 'Apply'}
                </button>
              </div>
              {couponError   && <div style={{ fontSize: '12px', color: '#dc2626', marginTop: '4px' }}>{couponError}</div>}
              {couponApplied && <div style={{ fontSize: '12px', color: '#16A34A', marginTop: '4px' }}>🎉 {couponApplied.code} — you save {fmt(couponApplied.discount)}!</div>}
            </div>

            <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px', color: '#64748b' }}>
                <span>Subtotal</span><span>{fmt(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px', color: '#16A34A' }}>
                  <span>Discount ({couponApplied?.code})</span><span>−{fmt(discount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '14px', color: '#64748b' }}>
                <span>Delivery</span><span>{delivery === 0 ? 'Free' : fmt(delivery)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '800' }}>
                <span>Total</span><span style={{ color: '#16A34A' }}>{fmt(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
