'use client';
import { useState, useEffect } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const PLANS = [
  { id: 'STARTER',      name: 'Starter',      price: '₹999',  note: '/month', desc: 'Website + 8 creatives' },
  { id: 'GROWTH',       name: 'Growth',        price: '₹2,999', note: '/month', desc: 'Full platform + Meta Ads', popular: true },
  { id: 'PROFESSIONAL', name: 'Professional',  price: '₹5,999', note: '/month', desc: '30 creatives + Priority support' },
];

export default function RegisterPage() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep]     = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', plan: 'GROWTH', referredByCode: '',
  });

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) setForm(f => ({ ...f, referredByCode: ref.toUpperCase() }));
  }, [searchParams]);

  function update(key: string, val: string) {
    setForm(f => ({ ...f, [key]: val }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step === 1) { setStep(2); return; }

    setLoading(true);
    try {
      const payload: Record<string, string> = {
        name: form.name, email: form.email, phone: form.phone,
        password: form.password, plan: form.plan,
      };
      if (form.referredByCode) payload.referredByCode = form.referredByCode.trim().toUpperCase();

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Registration failed');

      toast.success('Account created! Setting up your profile…');
      // Auto sign-in so middleware allows access to /onboarding
      const result = await signIn('credentials', {
        email:    form.email.toLowerCase(),
        password: form.password,
        redirect: false,
      });
      if (result?.error) {
        // Registration succeeded but auto-login failed — push to login with hint
        router.push('/login?registered=1');
      } else {
        router.push('/onboarding');
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl">
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {[1, 2].map(s => (
          <div key={s} className={`flex items-center gap-1 ${s < 2 ? 'flex-1' : ''}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold
              ${step >= s ? 'bg-primary-600 text-white' : 'bg-white/15 text-slate-400'}`}>
              {step > s ? <CheckCircle2 size={14} /> : s}
            </div>
            {s < 2 && <div className={`flex-1 h-0.5 ${step > s ? 'bg-primary-600' : 'bg-white/15'}`} />}
          </div>
        ))}
      </div>

      <h1 className="text-2xl font-bold text-slate-900 font-display mb-1">
        {step === 1 ? 'Create your account' : 'Choose your plan'}
      </h1>
      <p className="text-slate-500 text-sm mb-6">
        {step === 1 ? 'Get started in minutes. No credit card required.' : 'You can upgrade or cancel anytime.'}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {step === 1 && (
          <>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full name</label>
              <input type="text" value={form.name} onChange={e => update('name', e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900
                           placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all"
                placeholder="Your name" required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email address</label>
              <input type="email" value={form.email} onChange={e => update('email', e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900
                           placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all"
                placeholder="you@business.com" required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone number</label>
              <input type="tel" value={form.phone} onChange={e => update('phone', e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900
                           placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all"
                placeholder="9876543210" required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} value={form.password}
                  onChange={e => update('password', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900
                             placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all pr-12"
                  placeholder="Min 8 characters" required minLength={8} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Referral code <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input type="text" value={form.referredByCode}
                onChange={e => update('referredByCode', e.target.value.toUpperCase())}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900
                           placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all font-mono tracking-widest"
                placeholder="e.g. ABC123" maxLength={6} />
            </div>
          </>
        )}

        {step === 2 && (
          <div className="space-y-3">
            {PLANS.map(plan => (
              <label key={plan.id} className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all
                ${form.plan === plan.id
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                <input type="radio" name="plan" value={plan.id}
                  checked={form.plan === plan.id}
                  onChange={() => update('plan', plan.id)}
                  className="mt-0.5 accent-primary-600" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{plan.name}</span>
                    {plan.popular && (
                      <span className="text-xs bg-primary-600 text-white px-2 py-0.5 rounded-full font-semibold">Popular</span>
                    )}
                  </div>
                  <p className="text-slate-400 text-xs mt-0.5">{plan.desc}</p>
                </div>
                <div className="text-right">
                  <div className="text-slate-900 font-bold">{plan.price}</div>
                  <div className="text-slate-400 text-xs">{plan.note}</div>
                </div>
              </label>
            ))}
            <p className="text-xs text-slate-500 text-center pt-1">
              Advertising budget is charged separately. Free 7-day trial.
            </p>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          {step === 2 && (
            <button type="button" onClick={() => setStep(1)}
              className="flex-1 py-3 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-all">
              Back
            </button>
          )}
          <button type="submit" disabled={loading}
            className="flex-1 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl
                       transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary-600/30
                       disabled:opacity-60 disabled:cursor-not-allowed">
            {loading && <Loader2 size={18} className="animate-spin" />}
            {step === 1 ? 'Continue →' : loading ? 'Creating account...' : 'Create Account'}
          </button>
        </div>
      </form>

      <div className="mt-6 pt-6 border-t border-slate-200 text-center">
        <p className="text-slate-400 text-sm">
          Already have an account?{' '}
          <Link href="/login" className="text-primary-600 hover:text-primary-700 font-semibold">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
