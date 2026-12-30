'use client';
import { useParams, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function OrderConfirmedContent() {
  const params       = useParams();
  const searchParams = useSearchParams();
  const slug         = params.slug as string;
  const orderNumber  = searchParams.get('orderId') ?? 'your order';
  const cfStatus     = searchParams.get('order_status');
  const isPaid       = cfStatus === 'PAID' || !cfStatus; // assume paid if no status

  return (
    <div style={{ fontFamily: "'Inter',sans-serif", background: '#f8fafc', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ background: '#fff', borderRadius: '20px', padding: '48px 40px', maxWidth: '480px', width: '100%', textAlign: 'center', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
        {isPaid ? (
          <>
            <div style={{ fontSize: '72px', marginBottom: '16px' }}>🎉</div>
            <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', margin: '0 0 8px' }}>Order Placed!</h1>
            <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 24px' }}>
              Thank you for your order. We've received it and will process it shortly.
            </p>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '16px', marginBottom: '24px' }}>
              <div style={{ fontSize: '12px', color: '#166534', fontWeight: '600', marginBottom: '4px' }}>Order Number</div>
              <div style={{ fontSize: '20px', fontWeight: '800', color: '#15803D' }}>{orderNumber}</div>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '24px' }}>
              You'll receive a confirmation soon. The seller will contact you to arrange delivery.
            </p>
          </>
        ) : (
          <>
            <div style={{ fontSize: '72px', marginBottom: '16px' }}>❌</div>
            <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', margin: '0 0 8px' }}>Payment Failed</h1>
            <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 24px' }}>
              Your payment could not be processed. Please try again.
            </p>
          </>
        )}
        <a
          href={`/sites/${slug}`}
          style={{ display: 'block', background: '#16A34A', color: '#fff', padding: '14px', borderRadius: '10px', textDecoration: 'none', fontWeight: '700', fontSize: '15px' }}
        >
          Continue Shopping
        </a>
      </div>
    </div>
  );
}

export default function OrderConfirmedPage() {
  return (
    <Suspense>
      <OrderConfirmedContent />
    </Suspense>
  );
}
