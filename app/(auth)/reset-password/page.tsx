'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, Eye, EyeOff, KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token  = params.get('token') ?? '';

  const [password,  setPassword]  = useState('');
  const [confirm,   setConfirm]   = useState('');
  const [showPw,    setShowPw]    = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [done,      setDone]      = useState(false);

  if (!token) {
    return (
      <div className="text-center py-4">
        <p className="text-red-600 text-sm mb-4">Invalid or missing reset token.</p>
        <Link href="/forgot-password" className="text-primary-600 hover:text-primary-700 text-sm">
          Request a new reset link →
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) { toast.error('Passwords do not match'); return; }
    if (password.length < 8)  { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Reset failed');
      setDone(true);
      setTimeout(() => router.push('/login'), 3000);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="text-center py-4">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={32} className="text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 font-display mb-2">Password updated!</h2>
        <p className="text-slate-400 text-sm">Redirecting you to login...</p>
      </div>
    );
  }

  return (
    <>
      <Link href="/login"
        className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-900 text-sm mb-6 transition-colors">
        <ArrowLeft size={14} /> Back to login
      </Link>

      <h1 className="text-2xl font-bold text-slate-900 font-display mb-1">Set new password</h1>
      <p className="text-slate-500 text-sm mb-8">Choose a strong password — minimum 8 characters.</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">New Password</label>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'} value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900
                         placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30
                         focus:border-primary-500 transition-all pr-12"
              placeholder="Minimum 8 characters" minLength={8} required
            />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Confirm Password</label>
          <input
            type="password" value={confirm} onChange={e => setConfirm(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900
                       placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30
                       focus:border-primary-500 transition-all"
            placeholder="Repeat your new password" required
          />
        </div>
        <button type="submit" disabled={loading}
          className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl
                     transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary-600/30
                     disabled:opacity-60 disabled:cursor-not-allowed">
          {loading ? <Loader2 size={18} className="animate-spin" /> : <KeyRound size={18} />}
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl">
      <Suspense fallback={<div className="text-slate-400 text-sm text-center py-4">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
