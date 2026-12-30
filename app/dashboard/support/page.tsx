import { db } from '@/lib/db';
import { getClientFromSession } from '@/lib/auth';
import Link from 'next/link';
import { Plus, TicketCheck, Clock, CheckCircle2, XCircle, AlertCircle, MessageSquare } from 'lucide-react';
import { formatDate } from '@/lib/utils';

const STATUS_META: Record<string, { label: string; cls: string }> = {
  OPEN:            { label: 'Open',           cls: 'bg-blue-100 text-blue-800' },
  IN_PROGRESS:     { label: 'In Progress',    cls: 'bg-amber-100 text-amber-800' },
  WAITING_CLIENT:  { label: 'Reply Needed',   cls: 'bg-purple-100 text-purple-800' },
  RESOLVED:        { label: 'Resolved',       cls: 'bg-green-100 text-green-800' },
  CLOSED:          { label: 'Closed',         cls: 'bg-slate-100 text-slate-600' },
};

const CAT_LABELS: Record<string, string> = {
  WEBSITE_CHANGE:    'Website Change',
  CREATIVE_REQUEST:  'Creative Request',
  CAMPAIGN_HELP:     'Campaign Help',
  BILLING:           'Billing',
  TECHNICAL:         'Technical',
  GENERAL:           'General',
};

export default async function SupportPage() {
  const { client } = await getClientFromSession();

  const tickets = await db.supportTicket.findMany({
    where: { clientId: client.id },
    include: { _count: { select: { messages: true } } },
    orderBy: { updatedAt: 'desc' },
  });

  const open       = tickets.filter(t => t.status === 'OPEN').length;
  const inProgress = tickets.filter(t => t.status === 'IN_PROGRESS').length;
  const needReply  = tickets.filter(t => t.status === 'WAITING_CLIENT').length;
  const resolved   = tickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

  return (
    <div className="space-y-6 max-w-4xl">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">Support</h1>
          <p className="text-slate-500 text-sm mt-0.5">Raise requests, track improvements, get help from our team.</p>
        </div>
        <Link
          href="/dashboard/support/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl transition-colors"
        >
          <Plus size={16} /> New Request
        </Link>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { icon: <AlertCircle size={16} className="text-blue-500" />,   label: 'Open',          val: open },
          { icon: <Clock size={16} className="text-amber-500" />,        label: 'In Progress',   val: inProgress },
          { icon: <MessageSquare size={16} className="text-purple-500" />, label: 'Reply Needed', val: needReply },
          { icon: <CheckCircle2 size={16} className="text-green-500" />, label: 'Resolved',      val: resolved },
        ].map(s => (
          <div key={s.label} className="stat-card flex items-center gap-3">
            {s.icon}
            <div>
              <div className="text-xl font-black text-slate-900 font-display">{s.val}</div>
              <div className="text-xs text-slate-500">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Ticket list */}
      {tickets.length === 0 ? (
        <div className="card p-12 text-center">
          <TicketCheck size={40} className="mx-auto text-slate-300 mb-3" />
          <p className="font-semibold text-slate-700 mb-1">No support tickets yet</p>
          <p className="text-sm text-slate-400 mb-4">Need a website change, creative, or any help? Raise a request!</p>
          <Link href="/dashboard/support/new" className="btn-primary inline-flex items-center gap-2 text-sm">
            <Plus size={14} /> Raise a Request
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left px-5 py-3 text-slate-500 uppercase text-xs font-bold tracking-wide">Ticket</th>
                <th className="text-left px-5 py-3 text-slate-500 uppercase text-xs font-bold tracking-wide hidden sm:table-cell">Category</th>
                <th className="text-left px-5 py-3 text-slate-500 uppercase text-xs font-bold tracking-wide">Status</th>
                <th className="text-left px-5 py-3 text-slate-500 uppercase text-xs font-bold tracking-wide hidden md:table-cell">Messages</th>
                <th className="text-left px-5 py-3 text-slate-500 uppercase text-xs font-bold tracking-wide hidden md:table-cell">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {tickets.map(t => {
                const sm = STATUS_META[t.status] ?? STATUS_META.OPEN;
                return (
                  <tr key={t.id} className="table-row">
                    <td className="px-5 py-3.5">
                      <Link href={`/dashboard/support/${t.id}`} className="group">
                        <div className="font-semibold text-slate-900 group-hover:text-primary-600 transition-colors">
                          {t.title}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{t.ticketNumber}</div>
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 hidden sm:table-cell text-slate-500">
                      {CAT_LABELS[t.category] ?? t.category}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`badge text-xs ${sm.cls}`}>{sm.label}</span>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell text-slate-500">
                      {t._count.messages}
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell text-slate-400 text-xs">
                      {formatDate(t.updatedAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
