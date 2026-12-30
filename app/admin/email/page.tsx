'use client';
import { useState } from 'react';
import { Send, Users, AlertCircle, CheckCircle2 } from 'lucide-react';

const PLANS    = ['', 'STARTER', 'GROWTH', 'PROFESSIONAL'] as const;
const STATUSES = ['', 'TRIAL', 'ACTIVE', 'PAST_DUE', 'CANCELLED'] as const;

type Plan   = typeof PLANS[number];
type Status = typeof STATUSES[number];

const PLAN_LABELS:   Record<string, string> = { '': 'All Plans', STARTER: 'Starter', GROWTH: 'Growth', PROFESSIONAL: 'Professional' };
const STATUS_LABELS: Record<string, string> = { '': 'All Statuses', TRIAL: 'Trial', ACTIVE: 'Active', PAST_DUE: 'Past Due', CANCELLED: 'Cancelled' };

type Result = { sent: number; errors: number; total: number };

export default function AdminEmailPage() {
  const [subject,  setSubject]  = useState('');
  const [body,     setBody]     = useState('');
  const [plan,     setPlan]     = useState<Plan>('');
  const [status,   setStatus]   = useState<Status>('');
  const [sending,  setSending]  = useState(false);
  const [result,   setResult]   = useState<Result | null>(null);
  const [error,    setError]    = useState<string | null>(null);
  const [confirm,  setConfirm]  = useState(false);

  async function send() {
    if (!subject.trim() || !body.trim()) return;
    setConfirm(false);
    setSending(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/admin/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: subject.trim(),
          body: body.trim(),
          planFilter:   plan   || undefined,
          statusFilter: status || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Send failed');
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  }

  const filterLabel = [
    plan   ? PLAN_LABELS[plan]   : null,
    status ? STATUS_LABELS[status] : null,
  ].filter(Boolean).join(' + ') || 'All active clients';

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 font-display">Bulk Email</h1>
        <p className="text-slate-500 text-sm mt-1">Send an email to all or filtered clients. Uses Resend for delivery.</p>
      </div>

      <div className="card p-6 space-y-5">
        {/* Filters */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Users size={15} className="text-slate-500" />
            <span className="text-sm font-semibold text-slate-700">Recipient Filter</span>
            <span className="ml-auto badge text-xs bg-primary-100 text-primary-700">{filterLabel}</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Plan</label>
              <select className="input" value={plan} onChange={e => setPlan(e.target.value as Plan)}>
                {PLANS.map(p => <option key={p} value={p}>{PLAN_LABELS[p]}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Subscription Status</label>
              <select className="input" value={status} onChange={e => setStatus(e.target.value as Status)}>
                {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="h-px bg-slate-100" />

        {/* Email content */}
        <div>
          <label className="label">Subject *</label>
          <input
            className="input"
            placeholder="e.g. Important update from GrowthMark"
            value={subject}
            onChange={e => setSubject(e.target.value)}
          />
        </div>

        <div>
          <label className="label">Body *</label>
          <textarea
            className="input resize-none font-mono text-sm"
            rows={8}
            placeholder="Write your email body here. Plain text. Use line breaks for formatting."
            value={body}
            onChange={e => setBody(e.target.value)}
          />
          <p className="text-xs text-slate-400 mt-1">The email is sent in HTML format with the GrowthMark brand header. Each recipient gets personalised with their name.</p>
        </div>

        {/* Preview */}
        {body.trim() && (
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Preview</div>
            <div className="bg-white rounded-lg p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap border border-slate-200">
              {body}
            </div>
          </div>
        )}

        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex gap-2 text-sm text-amber-800">
          <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />
          This will send a real email to {filterLabel}. This action cannot be undone.
        </div>

        {!confirm ? (
          <div className="flex justify-end">
            <button
              className="btn-primary gap-2"
              onClick={() => setConfirm(true)}
              disabled={!subject.trim() || !body.trim() || sending}
            >
              <Send size={15} /> Review & Send
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="text-sm text-red-800 font-semibold">Confirm: Send to {filterLabel}?</div>
            <div className="flex gap-2">
              <button onClick={() => setConfirm(false)} className="btn-ghost text-sm">Cancel</button>
              <button onClick={send} disabled={sending} className="btn-primary bg-red-600 hover:bg-red-700 text-sm gap-1.5">
                <Send size={13} />
                {sending ? 'Sending…' : 'Send Now'}
              </button>
            </div>
          </div>
        )}

        {result && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3">
            <CheckCircle2 size={18} className="text-green-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-green-800">
              <div className="font-semibold">Email sent successfully</div>
              <div className="mt-1">Sent to {result.sent} recipients · {result.errors > 0 ? `${result.errors} failed` : 'No failures'}</div>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">{error}</div>
        )}
      </div>
    </div>
  );
}
