'use client';
import { useState } from 'react';
import { signIn, getSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const callbackUrl = params.get('callbackUrl') ?? '/dashboard';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);

    const result = await signIn('credentials', {
      email: email.toLowerCase(),
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      toast.error('Invalid email or password. Please try again.');
      return;
    }

    toast.success('Welcome back!');
    // Route admins to their panel, clients to dashboard
    const session = await getSession();
    const role = (session?.user as any)?.role ?? '';
    if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
      router.push('/admin');
    } else {
      router.push(callbackUrl);
    }
    router.refresh();
  }

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl">
      <h1 className="text-2xl font-bold text-slate-900 font-display mb-1">Sign in to your account</h1>
      <p className="text-slate-500 text-sm mb-8">Manage your digital presence from one place.</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email address</label>
          <input
            type="email" value={email} onChange={e => setEmail(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900
                       placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30
                       focus:border-primary-500 transition-all"
            placeholder="you@business.com"
            required autoComplete="email"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-sm font-semibold text-slate-700">Password</label>
            <Link href="/forgot-password" className="text-xs text-primary-600 hover:text-primary-700">Forgot password?</Link>
          </div>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'} value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900
                         placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30
                         focus:border-primary-500 transition-all pr-12"
              placeholder="••••••••"
              required autoComplete="current-password"
            />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading}
          className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl
                     transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary-600/30
                     disabled:opacity-60 disabled:cursor-not-allowed">
          {loading ? <Loader2 size={20} className="animate-spin" /> : <LogIn size={18} />}
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div className="mt-6 pt-6 border-t border-slate-200 text-center">
        <p className="text-slate-400 text-sm">
          New to GrowthMark?{' '}
          <Link href="/register" className="text-primary-600 hover:text-primary-700 font-semibold">
            Create an account
          </Link>
        </p>
      </div>

      {/* Demo credentials */}
      <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200">
        <p className="text-xs text-slate-400 text-center font-medium">Demo credentials</p>
        <p className="text-xs text-slate-300 text-center mt-1">ravi@example.com / demo123</p>
      </div>
    </div>
  );
}
