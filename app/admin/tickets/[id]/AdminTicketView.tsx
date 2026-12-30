'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Send, Loader2, User, Headphones, CheckCircle2, XCircle, Clock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

type Message = { id: string; content: string; isAdmin: boolean; authorName: string | null; createdAt: string };
type Ticket  = {
  id: string; ticketNumber: string; title: string; description: string;
  category: string; priority: string; status: string;
  messages: Message[]; createdAt: string; updatedAt: string;
  client: { businessName: string; city: string; id: string };
};

const STATUSES = ['OPEN','IN_PROGRESS','WAITING_CLIENT','RESOLVED','CLOSED'] as const;
const PRIORITIES = ['LOW','MEDIUM','HIGH','URGENT'] as const;

const STATUS_META: Record<string, { label: string; cls: string }> = {
  OPEN:            { label: 'Open',          cls: 'bg-blue-100 text-blue-800' },
  IN_PROGRESS:     { label: 'In Progress',   cls: 'bg-amber-100 text-amber-800' },
  WAITING_CLIENT:  { label: 'Awaiting Reply',cls: 'bg-purple-100 text-purple-800' },
  RESOLVED:        { label: 'Resolved',      cls: 'bg-green-100 text-green-800' },
  CLOSED:          { label: 'Closed',        cls: 'bg-slate-100 text-slate-600' },
};

const PRIORITY_CLS: Record<string, string> = {
  LOW: 'bg-slate-100 text-slate-600', MEDIUM: 'bg-amber-100 text-amber-700',
  HIGH: 'bg-red-100 text-red-700', URGENT: 'bg-red-200 text-red-900',
};

const CAT_LABELS: Record<string, string> = {
  WEBSITE_CHANGE: 'Website Change', CREATIVE_REQUEST: 'Creative Request',
  CAMPAIGN_HELP: 'Campaign Help', BILLING: 'Billing', TECHNICAL: 'Technical', GENERAL: 'General',
};

function timeAgo(d: string) {
  const diff = (Date.now() - new Date(d).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function AdminTicketView({ ticket: initial }: { ticket: Ticket }) {
  const router = useRouter();
  const [ticket, setTicket]   = useState(initial);
  const [reply,  setReply]    = useState('');
  const [sending, setSending] = useState(false);

  async function reload() {
    const res = await fetch(`/api/admin/tickets/${ticket.id}`);
    if (res.ok) { const d = await res.json(); setTicket(d.data); }
  }

  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!reply.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/tickets/${ticket.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: reply.trim() }),
      });
      if (!res.ok) throw new Error();
      setReply('');
      toast.success('Reply sent.');
      await reload();
    } catch {
      toast.error('Could not send reply.');
    } finally {
      setSending(false);
    }
  }

  async function updateStatus(status: string) {
    const res = await fetch(`/api/admin/tickets/${ticket.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) { toast.success('Status updated.'); await reload(); }
    else toast.error('Could not update status.');
  }

  async function updatePriority(priority: string) {
    const res = await fetch(`/api/admin/tickets/${ticket.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priority }),
    });
    if (res.ok) { toast.success('Priority updated.'); await reload(); }
    else toast.error('Could not update priority.');
  }

  const sm = STATUS_META[ticket.status] ?? STATUS_META.OPEN;

  return (
    <div className="grid lg:grid-cols-3 gap-6 max-w-6xl">

      {/* Left: conversation */}
      <div className="lg:col-span-2 space-y-4">
        {/* Ticket header */}
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="font-mono text-xs text-slate-400">{ticket.ticketNumber}</span>
            <span className={`badge text-xs ${sm.cls}`}>{sm.label}</span>
            <span className={`badge text-xs ${PRIORITY_CLS[ticket.priority]}`}>{ticket.priority}</span>
            <span className="badge text-xs bg-slate-100 text-slate-600">{CAT_LABELS[ticket.category] ?? ticket.category}</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 font-display">{ticket.title}</h2>
          <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
            <Clock size={11} /> Opened {timeAgo(ticket.createdAt)} · Updated {timeAgo(ticket.updatedAt)}
          </div>
        </div>

        {/* Thread */}
        <div className="card overflow-hidden">
          <div className="divide-y divide-slate-50">
            {ticket.messages.map(m => (
              <div key={m.id} className={`p-5 flex gap-3 ${m.isAdmin ? 'bg-primary-50/40' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs ${m.isAdmin ? 'bg-primary-600' : 'bg-slate-400'}`}>
                  {m.isAdmin ? <Headphones size={14} /> : <User size={14} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-xs font-semibold text-slate-700">
                      {m.isAdmin ? 'Support Team' : (m.authorName ?? ticket.client.businessName)}
                    </span>
                    {m.isAdmin && <span className="badge text-xs bg-primary-100 text-primary-700">Admin</span>}
                    <span className="text-xs text-slate-400 ml-auto">{timeAgo(m.createdAt)}</span>
                  </div>
                  <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{m.content}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Admin reply */}
          <form onSubmit={sendReply} className="border-t border-slate-100 p-4">
            <div className="flex gap-3 items-end">
              <div className="w-8 h-8 rounded-full flex-shrink-0 bg-primary-600 flex items-center justify-center">
                <Headphones size={14} className="text-white" />
              </div>
              <div className="flex-1">
                <textarea
                  value={reply}
                  onChange={e => setReply(e.target.value)}
                  placeholder="Type your reply to the client…"
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
                  onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) sendReply(e as any); }}
                />
                <p className="text-xs text-slate-400 mt-1">Reply will be sent as "Support Team" · Ctrl+Enter to send</p>
              </div>
              <button
                type="submit"
                disabled={sending || !reply.trim()}
                className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl disabled:opacity-40 transition-colors"
              >
                {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                {sending ? 'Sending' : 'Reply'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right: controls */}
      <div className="space-y-4">

        {/* Client info */}
        <div className="card p-4 space-y-2">
          <h3 className="font-bold text-slate-900 text-sm">Client</h3>
          <div className="text-sm font-semibold text-slate-700">{ticket.client.businessName}</div>
          <div className="text-xs text-slate-400">{ticket.client.city}</div>
          <a
            href={`/admin/clients/${ticket.client.id}`}
            className="inline-flex items-center gap-1 text-xs text-primary-600 font-semibold hover:underline mt-1"
          >
            View client <ArrowRight size={11} />
          </a>
        </div>

        {/* Status control */}
        <div className="card p-4 space-y-3">
          <h3 className="font-bold text-slate-900 text-sm">Status</h3>
          <div className="space-y-1.5">
            {STATUSES.map(s => (
              <button
                key={s}
                onClick={() => updateStatus(s)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold border transition-all flex items-center gap-2 ${
                  ticket.status === s
                    ? `${STATUS_META[s].cls} border-transparent`
                    : 'border-slate-200 text-slate-500 hover:border-slate-300'
                }`}
              >
                {ticket.status === s && <CheckCircle2 size={12} />}
                {STATUS_META[s].label}
              </button>
            ))}
          </div>
        </div>

        {/* Priority control */}
        <div className="card p-4 space-y-3">
          <h3 className="font-bold text-slate-900 text-sm">Priority</h3>
          <div className="grid grid-cols-2 gap-1.5">
            {PRIORITIES.map(p => (
              <button
                key={p}
                onClick={() => updatePriority(p)}
                className={`px-2 py-1.5 rounded-lg text-xs font-bold border transition-all ${PRIORITY_CLS[p]} ${
                  ticket.priority === p ? 'ring-2 ring-offset-1 ring-primary-400' : 'opacity-60 hover:opacity-100'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div className="card p-4 space-y-2">
          <h3 className="font-bold text-slate-900 text-sm">Quick Actions</h3>
          <button
            onClick={() => updateStatus('RESOLVED')}
            className="w-full flex items-center gap-2 px-3 py-2 bg-green-50 hover:bg-green-100 text-green-800 text-xs font-semibold rounded-lg border border-green-200 transition-colors"
          >
            <CheckCircle2 size={13} /> Mark as Resolved
          </button>
          <button
            onClick={() => updateStatus('CLOSED')}
            className="w-full flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-semibold rounded-lg border border-slate-200 transition-colors"
          >
            <XCircle size={13} /> Close Ticket
          </button>
        </div>
      </div>
    </div>
  );
}
