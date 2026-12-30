'use client';
import { useCart } from './CartContext';
import Link from 'next/link';

function fmt(paise: number) {
  return '₹' + (paise / 100).toLocaleString('en-IN');
}

export default function CartDrawer({ slug }: { slug: string }) {
  const { items, count, total, removeItem, updateQty, isOpen, openCart, closeCart } = useCart();

  if (!isOpen && count === 0) return null;

  return (
    <>
      {/* Floating cart button */}
      {count > 0 && !isOpen && (
        <button
          onClick={openCart}
          style={{
            position: 'fixed', bottom: '80px', right: '20px', zIndex: 9998,
            background: '#16A34A', color: '#fff', border: 'none', borderRadius: '50px',
            padding: '12px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center',
            gap: '8px', fontWeight: '700', fontSize: '14px', boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
          }}
        >
          🛒 {count} item{count > 1 ? 's' : ''} · {fmt(total)}
        </button>
      )}

      {/* Overlay */}
      {isOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.4)' }}
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      {isOpen && (
        <div style={{
          position: 'fixed', right: 0, top: 0, bottom: 0, zIndex: 9999,
          width: '100%', maxWidth: '420px', background: '#fff',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column',
        }}>
          {/* Header */}
          <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontWeight: '800', fontSize: '18px' }}>🛒 Your Cart ({count})</div>
            <button onClick={closeCart} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '24px', color: '#666', lineHeight: 1 }}>×</button>
          </div>

          {/* Items */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
            {items.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🛍️</div>
                <div>Your cart is empty</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {items.map(item => (
                  <div key={item.productId} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }} />
                    ) : (
                      <div style={{ width: '64px', height: '64px', background: '#f5f5f5', borderRadius: '8px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>🛍️</div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: '600', fontSize: '14px', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
                      <div style={{ color: '#16A34A', fontWeight: '700', fontSize: '14px', marginBottom: '8px' }}>{fmt(item.price)}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button onClick={() => updateQty(item.productId, item.qty - 1)} style={{ width: '28px', height: '28px', border: '1px solid #e0e0e0', borderRadius: '6px', background: '#fff', cursor: 'pointer', fontSize: '16px' }}>−</button>
                        <span style={{ fontWeight: '600', minWidth: '20px', textAlign: 'center' }}>{item.qty}</span>
                        <button onClick={() => updateQty(item.productId, item.qty + 1)} style={{ width: '28px', height: '28px', border: '1px solid #e0e0e0', borderRadius: '6px', background: '#fff', cursor: 'pointer', fontSize: '16px' }}>+</button>
                        <button onClick={() => removeItem(item.productId)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '12px' }}>Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div style={{ padding: '20px 24px', borderTop: '1px solid #f0f0f0', background: '#fafafa' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span style={{ fontWeight: '600', fontSize: '16px' }}>Total</span>
                <span style={{ fontWeight: '800', fontSize: '20px', color: '#16A34A' }}>{fmt(total)}</span>
              </div>
              <Link
                href={`/sites/${slug}/checkout`}
                onClick={closeCart}
                style={{
                  display: 'block', textAlign: 'center', background: '#16A34A', color: '#fff',
                  borderRadius: '12px', padding: '14px', fontWeight: '700', fontSize: '16px',
                  textDecoration: 'none',
                }}
              >
                Proceed to Checkout →
              </Link>
            </div>
          )}
        </div>
      )}
    </>
  );
}
