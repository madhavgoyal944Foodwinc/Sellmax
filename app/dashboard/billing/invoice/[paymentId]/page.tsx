import { db } from '@/lib/db';
import { getClientFromSession } from '@/lib/auth';
import { notFound, redirect } from 'next/navigation';
import { formatINR, formatDate } from '@/lib/utils';
import Link from 'next/link';
import { ArrowLeft, Printer } from 'lucide-react';

export const metadata = { title: 'Invoice — GrowthMark' };

export default async function InvoicePage({ params }: { params: { paymentId: string } }) {
  let clientData;
  try { clientData = await getClientFromSession(); }
  catch { redirect('/login'); }

  const { client } = clientData;

  const payment = await db.payment.findUnique({
    where: { id: params.paymentId },
    include: {
      subscription: true,
      client: { include: { user: true } },
    },
  });

  if (!payment || payment.clientId !== client.id) return notFound();
  if (payment.status !== 'CAPTURED') return notFound();

  const invoiceNumber = `GM-${payment.createdAt.getFullYear()}-${String(payment.id).slice(-6).toUpperCase()}`;
  const amountINR     = payment.amount / 100;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center gap-4 print:hidden">
        <Link href="/dashboard/billing" className="p-2 rounded-xl hover:bg-slate-100 text-slate-500">
          <ArrowLeft size={18} />
        </Link>
        <h1 className="text-xl font-bold text-slate-900 font-display flex-1">Invoice</h1>
        <button onClick={undefined} {...{ onclick: 'window.print()' }}
          className="btn-secondary gap-2 print:hidden">
          <Printer size={15} /> Print / Save PDF
        </button>
      </div>

      {/* Invoice body */}
      <div className="card p-8 space-y-8" id="invoice-body">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center text-white font-black text-xl">S</div>
            <div>
              <div className="font-bold text-slate-900 text-lg">GrowthMark</div>
              <div className="text-slate-500 text-sm">Digital Marketing Platform</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black text-slate-900 font-display">INVOICE</div>
            <div className="text-primary-600 font-mono font-semibold mt-1">{invoiceNumber}</div>
            <div className="text-slate-500 text-sm mt-1">{formatDate(payment.createdAt)}</div>
          </div>
        </div>

        <div className="h-px bg-slate-100" />

        {/* Bill to / From */}
        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Bill To</div>
            <div className="font-bold text-slate-900">{client.businessName}</div>
            <div className="text-slate-600 text-sm">{payment.client.user.email}</div>
            {client.phone && <div className="text-slate-600 text-sm">{client.phone}</div>}
            {client.city && <div className="text-slate-600 text-sm">{client.city}, {client.state}</div>}
          </div>
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Payment Details</div>
            <div className="text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction ID</span>
                <span className="font-mono text-xs text-slate-700">{payment.cashfreePaymentId ?? payment.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date</span>
                <span className="text-slate-700">{formatDate(payment.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <span className="badge bg-green-100 text-green-800 text-xs">Paid</span>
              </div>
            </div>
          </div>
        </div>

        <div className="h-px bg-slate-100" />

        {/* Line items */}
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left pb-3 text-slate-500 font-semibold">Description</th>
              <th className="text-right pb-3 text-slate-500 font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="py-4">
                <div className="font-semibold text-slate-900">
                  GrowthMark {payment.subscription.plan} Plan
                </div>
                <div className="text-slate-500 text-xs mt-0.5">
                  Digital Marketing Subscription · 1 Month
                </div>
              </td>
              <td className="py-4 text-right font-bold text-slate-900">
                {formatINR(payment.amount)}
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-200">
              <td className="pt-4 text-slate-500">Subtotal</td>
              <td className="pt-4 text-right text-slate-700">{formatINR(payment.amount)}</td>
            </tr>
            <tr>
              <td className="pt-1 text-slate-500 text-xs">GST (18%)*</td>
              <td className="pt-1 text-right text-slate-500 text-xs">Included</td>
            </tr>
            <tr className="border-t-2 border-slate-900">
              <td className="pt-3 font-black text-slate-900 text-base">Total Paid</td>
              <td className="pt-3 text-right font-black text-primary-600 text-xl">{formatINR(payment.amount)}</td>
            </tr>
          </tfoot>
        </table>

        <div className="h-px bg-slate-100" />

        {/* Footer note */}
        <div className="text-xs text-slate-400 space-y-1">
          <p>* GST is included in the total amount where applicable.</p>
          <p>Thank you for your business! For support, email support@growthmark.in</p>
          <p className="font-mono">{invoiceNumber} · GrowthMark Digital Marketing Pvt. Ltd.</p>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body { background: white; }
          .print\\:hidden { display: none !important; }
          #invoice-body { box-shadow: none; border: none; }
        }
      ` }} />
    </div>
  );
}
