import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { formatINR, formatDate } from '@/lib/utils';

export default async function AdminBillingPage() {
  await requireAdmin();

  const payments = await db.payment.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      client: { select: { businessName: true } },
      subscription: { select: { plan: true } },
    },
  });

  const totalRevenue = payments
    .filter(p => p.status === 'CAPTURED')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 font-display">Billing</h1>
        <p className="text-slate-500 text-sm">All payments processed through the platform.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="stat-card">
          <div className="text-3xl font-black text-slate-900 font-display">{formatINR(totalRevenue)}</div>
          <div className="text-slate-500 text-sm mt-1">Total Lifetime Revenue</div>
        </div>
        <div className="stat-card">
          <div className="text-3xl font-black text-green-600 font-display">
            {payments.filter(p => p.status === 'CAPTURED').length}
          </div>
          <div className="text-slate-500 text-sm mt-1">Successful Payments</div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-5 py-3 text-xs font-bold text-slate-500 uppercase">Business</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Plan</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Amount</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase hidden lg:table-cell">Payment ID</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-16 text-slate-400">No payments yet.</td></tr>
              ) : payments.map(p => (
                <tr key={p.id} className="table-row">
                  <td className="px-5 py-3 font-semibold text-slate-900">{p.client?.businessName ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{p.subscription?.plan ?? '—'}</td>
                  <td className="px-4 py-3 font-bold text-slate-900">{formatINR(p.amount)}</td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${p.status === 'CAPTURED' ? 'bg-green-100 text-green-800' : p.status === 'FAILED' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-slate-400 text-xs font-mono truncate max-w-xs">
                    {p.cashfreePaymentId ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
