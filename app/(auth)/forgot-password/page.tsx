'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Loader2, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email,   setEmail]   = useState('');
  const [loading, setLoading] = useState(false);
  const [sent,    setSent]    = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong');
      setSent(true);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={32} className="text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 font-display mb-2">Check your email</h1>
        <p className="text-slate-500 text-sm mb-6">
          We've sent a password reset link to <span className="text-white font-semibold">{email}</span>.
          The link expires in 1 hour.
        </p>
        <p className="text-slate-500 text-xs mb-6">
          Didn't receive it? Check your spam folder or{' '}
          <button onClick={() => setSent(false)} className="text-primary-600 hover:text-primary-700 underline">
            try again
          </button>.
        </p>
        <Link href="/login"
          className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700">
          <ArrowLeft size={14} /> Back to login
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl">
      <Link href="/login"
        className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-900 text-sm mb-6 transition-colors">
        <ArrowLeft size={14} /> Back to login
      </Link>

      <h1 className="text-2xl font-bold text-slate-900 font-display mb-1">Forgot your password?</h1>
      <p className="text-slate-500 text-sm mb-8">
        Enter your email and we'll send you a secure reset link.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email address</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900
                         placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30
                         focus:border-primary-500 transition-all"
              placeholder="you@business.com"
              required autoComplete="email"
            />
          </div>
        </div>

        <button type="submit" disabled={loading}
          className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl
                     transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary-600/30
                     disabled:opacity-60 disabled:cursor-not-allowed">
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>
    </div>
  );
}
