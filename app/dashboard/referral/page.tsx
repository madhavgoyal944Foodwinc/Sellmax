'use client';
import { useState, useEffect, useCallback } from 'react';
import { Copy, Gift, Users, CheckCircle2, Clock, Share2, Loader2, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';

type Referral = {
  id: string;
  businessName: string;
  city: string;
  joinedAt: string;
  plan: string;
  status: string;
  credited: boolean;
};

type ReferralData = {
  referralCode: string | null;
  walletCredits: number;
  referrals: Referral[];
  stats: {
    total: number;
    activated: number;
    pending: number;
    earned: number;
  };
};

const STATUS_STYLES: Record<string, string> = {
  ACTIVE:    'bg-green-50 text-green-700 border-green-200',
  TRIAL:     'bg-amber-50 text-amber-700 border-amber-200',
  EXPIRED:   'bg-red-50 text-red-600 border-red-200',
  CANCELLED: 'bg-slate-100 text-slate-500 border-slate-200',
};

export default function ReferralPage() {
  const [data, setData]       = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/referral');
      const json = await res.json();
      setData(json);
    } catch {
      toast.error('Failed to load referral data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const referralUrl = data?.referralCode
    ? `${window.location.origin}/register?ref=${data.referralCode}`
    : null;

  function copyLink() {
    if (!referralUrl) return;
    navigator.clipboard.writeText(referralUrl).then(() => {
      setCopied(true);
      toast.success('Link copied!');
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function shareWhatsApp() {
    if (!referralUrl || !data?.referralCode) return;
    const text = `Hey! I've been using GrowthMark to manage my business's digital marketing — it's been really helpful. Use my referral link to sign up and get started: ${referralUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={28} className="animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Refer & Earn</h1>
          <p className="text-slate-500 text-sm mt-0.5">Earn ₹500 wallet credit for every business you refer that activates a paid plan.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Wallet Credits</div>
          <div className="text-2xl font-black text-primary-600">
            ₹{((data?.walletCredits ?? 0) / 100).toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">redeemable on renewal</div>
        </div>
        <div className="card p-5">
          <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Total Referred</div>
          <div className="text-2xl font-black text-slate-900">{data?.stats.total ?? 0}</div>
          <div className="text-xs text-slate-400 mt-0.5">businesses signed up</div>
        </div>
        <div className="card p-5">
          <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Activated</div>
          <div className="text-2xl font-black text-green-600">{data?.stats.activated ?? 0}</div>
          <div className="text-xs text-slate-400 mt-0.5">paid plans — credited</div>
        </div>
        <div className="card p-5">
          <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Pending</div>
          <div className="text-2xl font-black text-amber-500">{data?.stats.pending ?? 0}</div>
          <div className="text-xs text-slate-400 mt-0.5">yet to activate</div>
        </div>
      </div>

      {/* Referral link card */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
            <Gift size={20} className="text-primary-600" />
          </div>
          <div>
            <div className="font-bold text-slate-900">Your Referral Link</div>
            <div className="text-xs text-slate-500">Share this link with other business owners</div>
          </div>
        </div>

        {data?.referralCode ? (
          <>
            {/* Code badge */}
            <div className="flex items-center gap-3 mb-4">
              <div className="font-mono font-black text-3xl text-primary-700 tracking-widest bg-primary-50 border-2 border-primary-200 rounded-2xl px-6 py-3">
                {data.referralCode}
              </div>
              <div className="text-xs text-slate-500">Your referral code</div>
            </div>

            {/* URL bar */}
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-mono text-xs text-slate-600 truncate">
                {referralUrl}
              </div>
              <button onClick={copyLink}
                className="flex items-center gap-2 px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl transition-colors">
                {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>

            {/* WhatsApp share */}
            <button onClick={shareWhatsApp}
              className="mt-3 w-full flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-colors">
              <Share2 size={18} />
              Share on WhatsApp
            </button>

            <p className="mt-4 text-xs text-slate-400 text-center">
              You earn ₹500 wallet credits when a referred business activates a paid subscription.
              Credits are applied automatically to your next renewal.
            </p>
          </>
        ) : (
          <div className="text-center py-6 text-slate-400">
            Referral code not yet assigned. Please contact support.
          </div>
        )}
      </div>

      {/* How it works */}
      <div className="card p-6">
        <h2 className="font-bold text-slate-900 mb-4">How it works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { step: '1', title: 'Share your link', desc: 'Send your referral link to other business owners via WhatsApp or any channel.' },
            { step: '2', title: 'They sign up', desc: 'The business registers using your link and sets up their GrowthMark account.' },
            { step: '3', title: 'You earn ₹500', desc: 'Once they activate a paid plan, ₹500 is added to your wallet — automatically.' },
          ].map(s => (
            <div key={s.step} className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center font-black text-sm">
                {s.step}
              </div>
              <div>
                <div className="font-semibold text-slate-900 text-sm">{s.title}</div>
                <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Referrals list */}
      <div className="card">
        <div className="flex items-center gap-3 p-5 border-b border-slate-100">
          <Users size={18} className="text-slate-500" />
          <h2 className="font-bold text-slate-900">Referred Businesses</h2>
          <span className="ml-auto text-xs bg-slate-100 text-slate-500 font-semibold px-2 py-0.5 rounded-full">
            {data?.referrals.length ?? 0}
          </span>
        </div>

        {!data?.referrals.length ? (
          <div className="py-16 text-center">
            <Users size={36} className="mx-auto mb-3 text-slate-200" />
            <div className="font-semibold text-slate-600">No referrals yet</div>
            <p className="text-slate-400 text-sm mt-1 max-w-xs mx-auto">
              Share your referral link with other business owners to start earning.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.referrals.map(r => (
              <div key={r.id} className="flex items-center gap-4 px-5 py-4">
                <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-sm flex-shrink-0">
                  {r.businessName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-900 truncate">{r.businessName}</div>
                  <div className="text-xs text-slate-400">
                    {r.city} · Joined {new Date(r.joinedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-xs font-semibold border rounded-full px-2.5 py-1 ${STATUS_STYLES[r.status] ?? STATUS_STYLES.TRIAL}`}>
                    {r.status}
                  </span>
                  {r.credited ? (
                    <span className="flex items-center gap-1 text-xs text-green-600 font-semibold">
                      <Wallet size={13} /> ₹500 earned
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Clock size={13} /> Pending
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
