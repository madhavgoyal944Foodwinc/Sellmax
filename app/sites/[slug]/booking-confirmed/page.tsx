'use client';
import { useParams, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

type BookingInfo = {
  name: string;
  phone: string;
  service: string | null;
  date: string;
  timeSlot: string;
  paymentStatus: string;
  paymentAmount: number;
};

export default function BookingConfirmedPage() {
  const params       = useParams();
  const searchParams = useSearchParams();
  const slug         = params.slug as string;
  const bookingId    = searchParams.get('bookingId');
  const orderStatus  = searchParams.get('order_status'); // from Cashfree return URL

  const [booking, setBooking] = useState<BookingInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!bookingId) { setLoading(false); return; }
    fetch(`/api/sites/${slug}/booking-status?bookingId=${bookingId}`)
      .then(r => r.json())
      .then(d => { if (d.booking) setBooking(d.booking); })
      .finally(() => setLoading(false));
  }, [bookingId, slug]);

  const isSuccess = !orderStatus || orderStatus === 'SUCCESS' || (booking?.paymentStatus === 'CAPTURED') || (booking?.paymentStatus === 'NOT_REQUIRED');
  const isFailed  = orderStatus === 'FAILED' || booking?.paymentStatus === 'FAILED';

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', fontFamily: "'Inter',sans-serif" }}>
        <div style={{ textAlign: 'center', color: '#94a3b8' }}>Loading…</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Inter',sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 16px' }}>
      <div style={{ background: '#fff', borderRadius: '20px', padding: '40px 32px', maxWidth: '480px', width: '100%', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', textAlign: 'center' }}>
        {isFailed ? (
          <>
            <div style={{ fontSize: '56px', marginBottom: '16px' }}>❌</div>
            <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#dc2626', marginBottom: '8px' }}>Payment Failed</h1>
            <p style={{ color: '#64748b', fontSize: '15px', lineHeight: '1.6', marginBottom: '28px' }}>
              Your booking could not be confirmed because the payment was not completed.
              Please try booking again.
            </p>
          </>
        ) : (
          <>
            <div style={{ fontSize: '56px', marginBottom: '16px' }}>🎉</div>
            <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#16A34A', marginBottom: '8px' }}>Booking Confirmed!</h1>
            <p style={{ color: '#64748b', fontSize: '15px', lineHeight: '1.6', marginBottom: '24px' }}>
              {booking?.paymentAmount && booking.paymentAmount > 0
                ? `₹${(booking.paymentAmount / 100).toLocaleString('en-IN')} paid successfully. Your appointment is confirmed!`
                : 'Your appointment request has been received. We\'ll call you to confirm.'}
            </p>
            {booking && (
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '16px', marginBottom: '24px', textAlign: 'left' }}>
                <Detail label="Name"    value={booking.name} />
                {booking.service && <Detail label="Service"  value={booking.service} />}
                <Detail label="Date"    value={new Date(booking.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} />
                <Detail label="Time"    value={booking.timeSlot} />
                <Detail label="Phone"   value={booking.phone} />
              </div>
            )}
          </>
        )}
        <a href={`/sites/${slug}`}
          style={{ display: 'inline-block', background: isFailed ? '#dc2626' : '#16A34A', color: '#fff', textDecoration: 'none', borderRadius: '12px', padding: '12px 28px', fontWeight: '700', fontSize: '15px' }}>
          {isFailed ? 'Try Again' : 'Back to Website'}
        </a>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #dcfce7', fontSize: '14px' }}>
      <span style={{ color: '#166534', fontWeight: '600' }}>{label}</span>
      <span style={{ color: '#0f172a', fontWeight: '500' }}>{value}</span>
    </div>
  );
}
