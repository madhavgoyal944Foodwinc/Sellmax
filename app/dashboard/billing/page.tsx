'use client';
import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CreditCard, CheckCircle2, Loader2, AlertCircle, ExternalLink, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDate } from '@/lib/utils';

type SubscriptionData = {
  id: string;
  plan: string;
  status: string;
  currentPeriodEnd: string | null;
  creativesPerMonth: number;
  videosPerMonth: number;
  hasMetaAds: boolean;
  hasLeadDashboard: boolean;
  hasCampaignOptimisation: boolean;
  hasPrioritySupport: boolean;
  cashfreeSubscriptionId: string | null;
  payments: Array<{ id: string; amount: number; status: string; createdAt: string }>;
};

const PLANS = [
  {
    id: 'STARTER', name: 'Starter', price: 999,
    features: [
      'Business website + subdomain',
      '8 marketing creatives/month',
      'WhatsApp lead button',
      'Monthly website maintenance',
    ],
    metaAds: false, videos: 0, highlight: false,
  },
  {
    id: 'GROWTH', name: 'Growth', price: 2999, popular: true,
    features: [
      'Business website + subdomain',
      '15 marketing creatives/month',
      '2 short videos/month',
      'Meta Ads management',
      'Lead dashboard (CRM)',
      'Monthly performance report',
    ],
    metaAds: true, videos: 2, highlight: true,
  },
  {
    id: 'PROFESSIONAL', name: 'Professional', price: 5999,
    features: [
      'Advanced website',
      '30 marketing creatives/month',
      '6 short videos/month',
      'Meta Ads + campaign optimisation',
      'Full lead management CRM',
      'Priority support',
    ],
    metaAds: true, videos: 6, highlight: false,
  },
];

function BillingInner() {
  const searchParams  = useSearchParams();
  const router        = useRouter();
  const cfSubReturn   = searchParams.get('cf_sub'); // set by Cashfree return_url

  const [sub,          setSub]          = useState<SubscriptionData | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [upgrading,    setUpgrading]    = useState<string | null>(null);
  const [cancelModal,  setCancelModal]  = useState(false);
  const [cancelling,   setCancelling]   = useState(false);
  const [walletCredits, setWalletCredits] = useState<number>(0);
  const [redeeming,    setRedeeming]    = useState(false);
  const [redeemModal,  setRedeemModal]  = useState(false);

  const loadSub = useCallback(() => {
    setLoading(true);
    Promise.all([
      fetch('/api/subscription').then(r => r.json()),
      fetch('/api/wallet').then(r => r.json()),
    ]).then(([subData, walletData]) => {
      setSub(subData.subscription);
      setWalletCredits(walletData.walletCredits ?? 0);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => { loadSub(); }, [loadSub]);

  async function handleRedeem() {
    setRedeeming(true);
    try {
      const res  = await fetch('/api/wallet', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ amount: walletCredits }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Redemption failed');
      toast.success(data.message);
      setWalletCredits(data.walletCredits);
      setRedeemModal(false);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setRedeeming(false);
    }
  }

  // Handle Cashfree return redirect — user came back from authorization page
  useEffect(() => {
    if (!cfSubReturn) return;

    // Remove the query param from URL immediately (clean URL)
    router.replace('/dashboard/billing', { scroll: false });

    const verifyAndActivate = async () => {
      const toastId = toast.loading('Verifying your subscription…');
      try {
        const res  = await fetch('/api/subscription/verify', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ subscriptionId: cfSubReturn }),
        });
        const data = await res.json();

        if (!res.ok) throw new Error(data.error ?? 'Verification failed');

        if (data.activated) {
          toast.success('Subscription activated! 🎉', { id: toastId });
        } else if (data.status === 'AUTHORIZED') {
          toast.success('Mandate authorized! Subscription activates on first payment.', { id: toastId, duration: 6000 });
        } else {
          toast.error(`Subscription not yet active (${data.status}). Please try again or contact support.`, { id: toastId });
        }
        loadSub();
      } catch (err: any) {
        toast.error(err.message ?? 'Could not verify subscription', { id: toastId });
      }
    };

    verifyAndActivate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfSubReturn]);

  async function handleSubscribe(planId: string) {
    setUpgrading(planId);
    try {
      const res  = await fetch('/api/subscription', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ plan: planId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to create subscription');

      // Redirect to Cashfree authorization page.
      // Cashfree redirects back to /dashboard/billing?cf_sub={subscriptionId}
      window.location.href = data.authLink;
    } catch (err: any) {
      toast.error(err.message ?? 'Could not initiate payment');
      setUpgrading(null);
    }
  }

  async function handleCancel() {
    setCancelling(true);
    try {
      const res = await fetch('/api/subscription', { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast.success('Subscription cancelled. Active until end of billing period.');
      setCancelModal(false);
      setSub(prev => prev ? { ...prev, status: 'CANCELLED' } : prev);
    } catch {
      toast.error('Could not cancel subscription. Please contact support.');
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-8 w-48" />
        <div className="grid lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-80 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const currentPlan = sub?.plan ?? 'STARTER';
  const isActive    = sub?.status === 'ACTIVE';
  const isTrial     = sub?.status === 'TRIAL';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Billing & Subscription</h1>
        <p className="text-slate-500 text-sm mt-0.5">Manage your plan. Payments processed securely via Cashfree.</p>
      </div>

      {/* Current plan summary */}
      {sub && (
        <div className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-4 flex-1">
            <div className="p-3 bg-primary-50 rounded-xl">
              <CreditCard size={24} className="text-primary-600" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-lg">{currentPlan} Plan</div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`badge text-xs ${
                  isActive ? 'bg-green-100 text-green-800' :
                  isTrial  ? 'bg-amber-100 text-amber-800' :
                  sub.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                  'bg-slate-100 text-slate-700'
                }`}>{sub.status}</span>
                {sub.currentPeriodEnd && isActive && (
                  <span className="text-slate-500 text-sm">· Renews {formatDate(sub.currentPeriodEnd)}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {sub.cashfreeSubscriptionId && (
              <span className="text-xs text-slate-400 font-mono hidden lg:block truncate max-w-xs">
                {sub.cashfreeSubscriptionId}
              </span>
            )}
            {isActive && (
              <button onClick={() => setCancelModal(true)}
                className="text-sm text-red-500 hover:text-red-700 font-semibold hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                Cancel
              </button>
            )}
          </div>
        </div>
      )}

      {/* Wallet credits */}
      {walletCredits > 0 && (
        <div className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4 border-amber-200 bg-amber-50/40">
          <div className="flex items-center gap-4 flex-1">
            <div className="p-3 bg-amber-100 rounded-xl">
              <Wallet size={24} className="text-amber-600" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-lg">
                ₹{(walletCredits / 100).toLocaleString('en-IN')} Wallet Credits
              </div>
              <div className="text-slate-500 text-sm mt-0.5">
                Earned from referrals · Apply to your next renewal
              </div>
            </div>
          </div>
          <button onClick={() => setRedeemModal(true)}
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-sm transition-colors flex items-center gap-2">
            <Wallet size={15} /> Redeem Credits
          </button>
        </div>
      )}

      {/* What's included */}
      {sub && isActive && (
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { label: 'Creatives / month', val: sub.creativesPerMonth },
            { label: 'Short Videos / month', val: sub.videosPerMonth },
            { label: 'Meta Ads', val: sub.hasMetaAds ? '✓ Included' : '✗ Not included' },
          ].map(item => (
            <div key={item.label} className="stat-card text-center">
              <div className="text-2xl font-black text-slate-900 font-display">{item.val}</div>
              <div className="text-slate-500 text-xs mt-1">{item.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Plan cards */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          {isActive ? 'Change Plan' : 'Choose a Plan'}
        </h2>
        <div className="grid lg:grid-cols-3 gap-4 items-start">
          {PLANS.map(plan => {
            const isCurrent  = plan.id === currentPlan && isActive;
            const isSelected = upgrading === plan.id;
            return (
              <div key={plan.id}
                className={`card p-5 relative transition-shadow
                  ${plan.popular ? 'border-primary-400 shadow-lg shadow-primary-100/50' : ''}
                  ${isCurrent  ? 'ring-2 ring-green-400' : ''}
                `}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
                    Most Popular
                  </div>
                )}
                {isCurrent && (
                  <div className="absolute -top-3 right-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                    Current
                  </div>
                )}

                <div className="mb-5">
                  <div className="font-bold text-slate-900 text-lg font-display">{plan.name}</div>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-black text-slate-900 font-display">₹{plan.price.toLocaleString('en-IN')}</span>
                    <span className="text-slate-400 text-sm">/month</span>
                  </div>
                </div>

                <ul className="space-y-2.5 mb-6">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle2 size={15} className="text-green-500 flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                  <li className="text-xs text-slate-400 pt-1">Ad spend billed separately via Meta</li>
                </ul>

                <button
                  onClick={() => !isCurrent && handleSubscribe(plan.id)}
                  disabled={isCurrent || !!upgrading}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2
                    ${isCurrent
                      ? 'bg-green-50 text-green-700 cursor-default'
                      : plan.popular
                        ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-md shadow-primary-600/25'
                        : 'border-2 border-primary-600 text-primary-600 hover:bg-primary-50'
                    } disabled:opacity-60`}>
                  {isSelected
                    ? <><Loader2 size={15} className="animate-spin" /> Redirecting…</>
                    : isCurrent
                      ? '✓ Current Plan'
                      : <><ExternalLink size={14} /> Pay with Cashfree</>}
                </button>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-slate-400 text-center mt-4">
          Payments secured by <span className="font-semibold">Cashfree</span> · UPI, Cards, Net Banking accepted · Cancel anytime
        </p>
      </div>

      {/* Payment history */}
      {sub?.payments && sub.payments.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-4">Payment History</h2>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-5 py-3 text-xs font-bold text-slate-500 uppercase">Date</th>
                  <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Amount</th>
                  <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {sub.payments.map(p => (
                  <tr key={p.id} className="table-row">
                    <td className="px-5 py-3 text-slate-700">{formatDate(p.createdAt)}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">₹{(p.amount / 100).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${p.status === 'CAPTURED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {p.status === 'CAPTURED' && (
                        <a href={`/dashboard/billing/invoice/${p.id}`}
                          className="text-xs text-primary-600 hover:underline font-semibold flex items-center gap-1">
                          <ExternalLink size={11} /> Invoice
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Redeem modal */}
      {redeemModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-amber-50 rounded-xl"><Wallet size={22} className="text-amber-600" /></div>
              <h3 className="text-lg font-bold text-slate-900">Redeem Wallet Credits</h3>
            </div>
            <p className="text-slate-600 text-sm mb-2">
              You have <strong>₹{(walletCredits / 100).toLocaleString('en-IN')}</strong> in wallet credits.
            </p>
            <p className="text-slate-500 text-sm mb-5">
              Clicking "Redeem" will notify our team to apply this as a discount on your next renewal. Credits are non-refundable.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setRedeemModal(false)} disabled={redeeming}
                className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleRedeem} disabled={redeeming}
                className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
                {redeeming && <Loader2 size={14} className="animate-spin" />}
                Redeem ₹{(walletCredits / 100).toLocaleString('en-IN')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel modal */}
      {cancelModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-50 rounded-xl"><AlertCircle size={22} className="text-red-600" /></div>
              <h3 className="text-lg font-bold text-slate-900">Cancel Subscription?</h3>
            </div>
            <p className="text-slate-600 text-sm mb-5">
              Your subscription stays active until the end of the current billing period. After that, your website will be paused and creatives will stop.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setCancelModal(false)}
                className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors">
                Keep Plan
              </button>
              <button onClick={handleCancel} disabled={cancelling}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
                {cancelling && <Loader2 size={14} className="animate-spin" />}
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BillingPage() {
  return (
    <Suspense fallback={<div className="skeleton h-96 rounded-2xl" />}>
      <BillingInner />
    </Suspense>
  );
}
