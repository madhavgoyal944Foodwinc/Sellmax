import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { TicketCheck, AlertCircle, Clock, MessageSquare, CheckCircle2 } from 'lucide-react';

const STATUS_META: Record<string, { label: string; cls: string }> = {
  OPEN:            { label: 'Open',         cls: 'bg-blue-100 text-blue-800' },
  IN_PROGRESS:     { label: 'In Progress',  cls: 'bg-amber-100 text-amber-800' },
  WAITING_CLIENT:  { label: 'Awaiting Reply', cls: 'bg-purple-100 text-purple-800' },
  RESOLVED:        { label: 'Resolved',     cls: 'bg-green-100 text-green-800' },
  CLOSED:          { label: 'Closed',       cls: 'bg-slate-100 text-slate-600' },
};

const PRIORITY_CLS: Record<string, string> = {
  LOW: 'bg-slate-100 text-slate-600',
  MEDIUM: 'bg-amber-100 text-amber-700',
  HIGH: 'bg-red-100 text-red-700',
  URGENT: 'bg-red-200 text-red-900 font-bold',
};

const CAT_LABELS: Record<string, string> = {
  WEBSITE_CHANGE: 'Website', CREATIVE_REQUEST: 'Creative',
  CAMPAIGN_HELP: 'Campaign', BILLING: 'Billing', TECHNICAL: 'Technical', GENERAL: 'General',
};

export default async function AdminTicketsPage() {
  await requireAdmin();

  const tickets = await db.supportTicket.findMany({
    include: {
      client: { select: { businessName: true, city: true, id: true } },
      _count: { select: { messages: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });

  const open       = tickets.filter(t => t.status === 'OPEN').length;
  const inProgress = tickets.filter(t => t.status === 'IN_PROGRESS').length;
  const urgent     = tickets.filter(t => t.priority === 'URGENT' && t.status !== 'RESOLVED' && t.status !== 'CLOSED').length;
  const resolved   = tickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 font-display">Support Tickets</h1>
        <p className="text-slate-500 text-sm mt-0.5">All client requests and improvement tickets.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { icon: <AlertCircle size={16} className="text-blue-500" />,   label: 'Open',        val: open },
          { icon: <Clock size={16} className="text-amber-500" />,        label: 'In Progress', val: inProgress },
          { icon: <MessageSquare size={16} className="text-red-500" />,  label: 'Urgent',      val: urgent },
          { icon: <CheckCircle2 size={16} className="text-green-500" />, label: 'Resolved',    val: resolved },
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

      {tickets.length === 0 ? (
        <div className="card p-10 text-center">
          <TicketCheck size={36} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-500 text-sm">No tickets yet. Clients can raise requests from their dashboard.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left px-5 py-3 text-slate-500 uppercase text-xs font-bold tracking-wide">Ticket</th>
                <th className="text-left px-5 py-3 text-slate-500 uppercase text-xs font-bold tracking-wide">Client</th>
                <th className="text-left px-5 py-3 text-slate-500 uppercase text-xs font-bold tracking-wide hidden sm:table-cell">Category</th>
                <th className="text-left px-5 py-3 text-slate-500 uppercase text-xs font-bold tracking-wide">Priority</th>
                <th className="text-left px-5 py-3 text-slate-500 uppercase text-xs font-bold tracking-wide">Status</th>
                <th className="text-left px-5 py-3 text-slate-500 uppercase text-xs font-bold tracking-wide hidden md:table-cell">Msgs</th>
                <th className="text-left px-5 py-3 text-slate-500 uppercase text-xs font-bold tracking-wide hidden md:table-cell">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {tickets.map(t => {
                const sm = STATUS_META[t.status] ?? STATUS_META.OPEN;
                return (
                  <tr key={t.id} className="table-row">
                    <td className="px-5 py-3.5">
                      <Link href={`/admin/tickets/${t.id}`} className="group">
                        <div className="font-semibold text-slate-900 group-hover:text-primary-600 transition-colors">
                          {t.title}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5 font-mono">{t.ticketNumber}</div>
                      </Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <Link href={`/admin/clients/${t.client.id}`} className="text-slate-700 hover:text-primary-600 font-medium">
                        {t.client.businessName}
                      </Link>
                      <div className="text-xs text-slate-400">{t.client.city}</div>
                    </td>
                    <td className="px-5 py-3.5 hidden sm:table-cell text-slate-500">
                      {CAT_LABELS[t.category] ?? t.category}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`badge text-xs ${PRIORITY_CLS[t.priority]}`}>{t.priority}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`badge text-xs ${sm.cls}`}>{sm.label}</span>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell text-slate-500">{t._count.messages}</td>
                    <td className="px-5 py-3.5 hidden md:table-cell text-slate-400 text-xs">{formatDate(t.updatedAt)}</td>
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
