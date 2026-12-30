'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Send, Loader2, User, Headphones, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

type Message = {
  id: string;
  content: string;
  isAdmin: boolean;
  authorName: string | null;
  createdAt: string;
};

type Ticket = {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
};

const STATUS_META: Record<string, { label: string; cls: string }> = {
  OPEN:            { label: 'Open',         cls: 'bg-blue-100 text-blue-800' },
  IN_PROGRESS:     { label: 'In Progress',  cls: 'bg-amber-100 text-amber-800' },
  WAITING_CLIENT:  { label: 'Reply Needed', cls: 'bg-purple-100 text-purple-800' },
  RESOLVED:        { label: 'Resolved',     cls: 'bg-green-100 text-green-800' },
  CLOSED:          { label: 'Closed',       cls: 'bg-slate-100 text-slate-600' },
};

const PRIORITY_CLS: Record<string, string> = {
  LOW: 'bg-slate-100 text-slate-600',
  MEDIUM: 'bg-amber-100 text-amber-700',
  HIGH: 'bg-red-100 text-red-700',
  URGENT: 'bg-red-200 text-red-900',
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

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function load() {
    const res = await fetch(`/api/tickets/${id}`);
    if (res.ok) {
      const data = await res.json();
      setTicket(data.data);
    }
  }

  useEffect(() => { load(); }, [id]);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ticket?.messages.length]);

  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!reply.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/tickets/${id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: reply.trim() }),
      });
      if (!res.ok) throw new Error();
      setReply('');
      await load();
    } catch {
      toast.error('Could not send message. Try again.');
    } finally {
      setSending(false);
    }
  }

  if (!ticket) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={28} className="animate-spin text-primary-500" />
      </div>
    );
  }

  const sm = STATUS_META[ticket.status] ?? STATUS_META.OPEN;
  const isClosed = ticket.status === 'CLOSED' || ticket.status === 'RESOLVED';

  return (
    <div className="max-w-3xl space-y-5">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link href="/dashboard/support" className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors mt-0.5">
          <ArrowLeft size={18} />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-xs font-mono text-slate-400">{ticket.ticketNumber}</span>
            <span className={`badge text-xs ${sm.cls}`}>{sm.label}</span>
            <span className={`badge text-xs ${PRIORITY_CLS[ticket.priority]}`}>{ticket.priority}</span>
            <span className="badge text-xs bg-slate-100 text-slate-600">{CAT_LABELS[ticket.category] ?? ticket.category}</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 font-display">{ticket.title}</h1>
          <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
            <Clock size={11} /> Opened {timeAgo(ticket.createdAt)} · Last updated {timeAgo(ticket.updatedAt)}
          </div>
        </div>
      </div>

      {/* Conversation thread */}
      <div className="card overflow-hidden">
        <div className="divide-y divide-slate-50">
          {ticket.messages.map((m, i) => (
            <div key={m.id} className={`p-5 flex gap-3 ${m.isAdmin ? 'bg-primary-50/40' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold ${m.isAdmin ? 'bg-primary-600' : 'bg-slate-400'}`}>
                {m.isAdmin ? <Headphones size={14} /> : <User size={14} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-slate-700">
                    {m.isAdmin ? 'Support Team' : (m.authorName ?? 'You')}
                  </span>
                  {m.isAdmin && (
                    <span className="badge text-xs bg-primary-100 text-primary-700">Team</span>
                  )}
                  <span className="text-xs text-slate-400 ml-auto">{timeAgo(m.createdAt)}</span>
                </div>
                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{m.content}</div>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Reply box */}
        {!isClosed ? (
          <form onSubmit={sendReply} className="border-t border-slate-100 p-4">
            <div className="flex gap-3 items-end">
              <div className="w-8 h-8 rounded-full flex-shrink-0 bg-slate-200 flex items-center justify-center">
                <User size={14} className="text-slate-500" />
              </div>
              <div className="flex-1">
                <textarea
                  value={reply}
                  onChange={e => setReply(e.target.value)}
                  placeholder="Type your reply…"
                  rows={2}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
                  onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) sendReply(e as any); }}
                />
                <p className="text-xs text-slate-400 mt-1">Ctrl+Enter to send</p>
              </div>
              <button
                type="submit"
                disabled={sending || !reply.trim()}
                className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-40"
              >
                {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                {sending ? 'Sending' : 'Send'}
              </button>
            </div>
          </form>
        ) : (
          <div className="border-t border-slate-100 p-4 text-center text-sm text-slate-400">
            This ticket is {ticket.status.toLowerCase()}. <Link href="/dashboard/support/new" className="text-primary-600 font-semibold hover:underline">Open a new request</Link> if you need more help.
          </div>
        )}
      </div>
    </div>
  );
}
