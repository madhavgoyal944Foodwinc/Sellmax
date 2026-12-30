'use client';
import { useState } from 'react';

type Props = {
  slug:                string;
  primaryColor:        string;
  services?:           string[];
  timeSlots?:          string[];
  heading?:            string;
  subheading?:         string;
  paymentMode?:        string; // NONE | ADVANCE | FULL
  advanceAmount?:      number; // paise
};

const DEFAULT_SLOTS = [
  '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '2:00 PM', '3:00 PM',  '4:00 PM',  '5:00 PM', '6:00 PM',
];

function fmt(paise: number) {
  return '₹' + (paise / 100).toLocaleString('en-IN');
}

export default function BookingForm({ slug, primaryColor, services, timeSlots, heading, subheading, paymentMode = 'NONE', advanceAmount = 0 }: Props) {
  const slots  = timeSlots ?? DEFAULT_SLOTS;
  const today  = new Date().toISOString().split('T')[0];
  const needsPayment = (paymentMode === 'ADVANCE' || paymentMode === 'FULL') && advanceAmount > 0;

  const [name,    setName]    = useState('');
  const [phone,   setPhone]   = useState('');
  const [email,   setEmail]   = useState('');
  const [service, setService] = useState(services?.[0] ?? '');
  const [date,    setDate]    = useState('');
  const [slot,    setSlot]    = useState('');
  const [notes,   setNotes]   = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !date || !slot) {
      setError('Please fill in name, phone, date and time slot.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`/api/sites/${slug}/booking`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:     name.trim(),
          phone:    phone.trim(),
          email:    email.trim() || undefined,
          service:  service || undefined,
          date,
          timeSlot: slot,
          notes:    notes.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error ?? 'Submission failed');
      }
      const data = await res.json();
      if (data.requiresPayment && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setSuccess(true);
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const c = primaryColor;

  if (success) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ fontSize: '52px', marginBottom: '16px' }}>✅</div>
        <h3 style={{ color: c, fontWeight: '800', fontSize: '22px', marginBottom: '8px' }}>
          Booking Request Received!
        </h3>
        <p style={{ color: '#64748b', fontSize: '15px', lineHeight: '1.6' }}>
          Thank you, <strong>{name}</strong>! We've received your booking for{' '}
          {date && new Date(date + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          {slot && ` at ${slot}`}.
          <br />We'll call you to confirm.
        </p>
      </div>
    );
  }

  return (
    <div>
      {heading && (
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', marginBottom: '8px' }}>{heading}</h2>
          {subheading && <p style={{ color: '#64748b', fontSize: '15px' }}>{subheading}</p>}
        </div>
      )}

      {needsPayment && (
        <div style={{ background: '#fffbeb', border: '1.5px solid #fcd34d', borderRadius: '12px', padding: '12px 16px', marginBottom: '20px', textAlign: 'center', maxWidth: '480px', margin: '0 auto 20px' }}>
          <span style={{ fontSize: '14px', color: '#92400e', fontWeight: '600' }}>
            💳 {paymentMode === 'FULL' ? 'Full payment' : 'Advance payment'} of{' '}
            <strong>{fmt(advanceAmount)}</strong> required to confirm booking
          </span>
        </div>
      )}

      <form onSubmit={submit} style={{ maxWidth: '480px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Name + Phone */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={labelStyle}>Your Name *</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Rahul Sharma" required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Phone *</label>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="98765 43210" required style={inputStyle} />
          </div>
        </div>

        {/* Email */}
        <div>
          <label style={labelStyle}>Email (optional)</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" style={inputStyle} />
        </div>

        {/* Service dropdown */}
        {services && services.length > 0 && (
          <div>
            <label style={labelStyle}>Service</label>
            <select value={service} onChange={e => setService(e.target.value)} style={inputStyle}>
              {services.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        )}

        {/* Date + Time */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={labelStyle}>Preferred Date *</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} min={today} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Time Slot *</label>
            <select value={slot} onChange={e => setSlot(e.target.value)} required style={inputStyle}>
              <option value="">Choose a time</option>
              {slots.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label style={labelStyle}>Any special requests (optional)</label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="e.g. Bridal package, first-time patient…" rows={3} style={{ ...inputStyle, resize: 'none' as const }} />
        </div>

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '10px 14px', color: '#dc2626', fontSize: '13px' }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            background:    loading ? '#94a3b8' : c,
            color:         '#fff',
            border:        'none',
            borderRadius:  '12px',
            padding:       '14px',
            fontSize:      '15px',
            fontWeight:    '700',
            cursor:        loading ? 'not-allowed' : 'pointer',
            transition:    'opacity 0.2s',
          }}>
          {loading
            ? (needsPayment ? 'Redirecting to payment…' : 'Booking…')
            : needsPayment
              ? `📅 Book & Pay ${fmt(advanceAmount)}`
              : '📅 Book Appointment'}
        </button>
      </form>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display:       'block',
  fontSize:      '12px',
  fontWeight:    '700',
  color:         '#475569',
  textTransform: 'uppercase',
  letterSpacing: '0.4px',
  marginBottom:  '5px',
};

const inputStyle: React.CSSProperties = {
  width:       '100%',
  boxSizing:   'border-box',
  padding:     '10px 12px',
  border:      '1.5px solid #e2e8f0',
  borderRadius:'10px',
  fontSize:    '14px',
  color:       '#0f172a',
  background:  '#fff',
  outline:     'none',
  fontFamily:  'inherit',
};
