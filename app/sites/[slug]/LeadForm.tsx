'use client';
import { useState } from 'react';

type Props = {
  slug: string;
  primaryColor: string;
  phone: string;
};

export default function LeadForm({ slug, primaryColor, phone }: Props) {
  const [form, setForm]       = useState({ name: '', phone: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [done, setDone]       = useState(false);
  const [error, setError]     = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/public/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessSlug: slug,
          name:         form.name.trim(),
          phone:        form.phone.trim(),
          message:      form.message.trim() || undefined,
          source:       'WEBSITE',
          pageUrl:      window.location.href,
        }),
      });
      if (!res.ok) throw new Error('Failed');
      setDone(true);
    } catch {
      setError('Something went wrong. Please call us directly.');
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div style={{
        textAlign: 'center', padding: '32px',
        background: '#f0fdf4', borderRadius: '16px',
        border: '1.5px solid #bbf7d0',
      }}>
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>✅</div>
        <h3 style={{ color: '#15803d', fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>
          Thank you, {form.name.split(' ')[0]}!
        </h3>
        <p style={{ color: '#166534', fontSize: '15px' }}>
          We've received your enquiry and will get back to you shortly on <strong>{form.phone}</strong>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>
            Your Name *
          </label>
          <input
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="Ramesh Sharma"
            required
            style={{
              width: '100%', padding: '12px 14px',
              border: '1.5px solid #e2e8f0', borderRadius: '10px',
              fontSize: '15px', outline: 'none', boxSizing: 'border-box',
              transition: 'border-color 0.2s',
            }}
            onFocus={e => (e.currentTarget.style.borderColor = primaryColor)}
            onBlur={e  => (e.currentTarget.style.borderColor = '#e2e8f0')}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>
            Phone Number *
          </label>
          <input
            type="tel"
            value={form.phone}
            onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
            placeholder="9876543210"
            required
            style={{
              width: '100%', padding: '12px 14px',
              border: '1.5px solid #e2e8f0', borderRadius: '10px',
              fontSize: '15px', outline: 'none', boxSizing: 'border-box',
              transition: 'border-color 0.2s',
            }}
            onFocus={e => (e.currentTarget.style.borderColor = primaryColor)}
            onBlur={e  => (e.currentTarget.style.borderColor = '#e2e8f0')}
          />
        </div>
      </div>
      <div>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>
          Message (optional)
        </label>
        <textarea
          value={form.message}
          onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
          placeholder="Tell us what you're looking for..."
          rows={3}
          style={{
            width: '100%', padding: '12px 14px',
            border: '1.5px solid #e2e8f0', borderRadius: '10px',
            fontSize: '15px', outline: 'none', boxSizing: 'border-box',
            resize: 'vertical', fontFamily: 'inherit',
            transition: 'border-color 0.2s',
          }}
          onFocus={e => (e.currentTarget.style.borderColor = primaryColor)}
          onBlur={e  => (e.currentTarget.style.borderColor = '#e2e8f0')}
        />
      </div>
      {error && (
        <p style={{ color: '#dc2626', fontSize: '14px', background: '#fef2f2', padding: '10px 14px', borderRadius: '8px' }}>
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        style={{
          padding: '14px 28px', background: primaryColor, color: '#fff',
          border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '700',
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.7 : 1,
          transition: 'opacity 0.2s, transform 0.1s',
          boxShadow: `0 4px 14px ${primaryColor}44`,
        }}
      >
        {loading ? 'Sending...' : 'Send Enquiry →'}
      </button>
      <p style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>
        Or call us directly:{' '}
        <a href={`tel:${phone}`} style={{ color: primaryColor, fontWeight: '600', textDecoration: 'none' }}>
          {phone}
        </a>
      </p>
    </form>
  );
}
