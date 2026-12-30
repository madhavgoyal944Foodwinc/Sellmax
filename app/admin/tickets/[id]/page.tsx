import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import AdminTicketView from './AdminTicketView';

export default async function AdminTicketDetailPage({ params }: { params: { id: string } }) {
  await requireAdmin();

  const ticket = await db.supportTicket.findUnique({
    where: { id: params.id },
    include: {
      client: { select: { businessName: true, city: true, id: true } },
      messages: { orderBy: { createdAt: 'asc' } },
    },
  });

  if (!ticket) notFound();

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <Link href="/admin/tickets" className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 font-display">Ticket: {ticket.ticketNumber}</h1>
          <p className="text-slate-500 text-sm mt-0.5">From {ticket.client.businessName}</p>
        </div>
      </div>
      <AdminTicketView ticket={ticket as any} />
    </div>
  );
}
