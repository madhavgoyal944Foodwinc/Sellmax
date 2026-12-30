'use client';
import { useState, useEffect, useCallback } from 'react';
import { ShoppingBag, Package, Truck, CheckCircle2, XCircle, Clock, ChevronDown, FileText } from 'lucide-react';

type Order = {
  id:            string;
  orderNumber:   string;
  customerName:  string;
  customerPhone: string;
  customerEmail: string | null;
  items:         any[];
  subtotal:      number;
  total:         number;
  deliveryCharge: number;
  address:       any;
  notes:         string | null;
  status:        string;
  paymentStatus: string;
  createdAt:     string;
};

type Stats = { total: number; pending: number; confirmed: number; revenue: number };

const STATUS_COLORS: Record<string, string> = {
  PENDING:    'bg-amber-100 text-amber-800',
  CONFIRMED:  'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-purple-100 text-purple-800',
  SHIPPED:    'bg-indigo-100 text-indigo-800',
  DELIVERED:  'bg-green-100 text-green-800',
  CANCELLED:  'bg-red-100 text-red-800',
};

const PAY_COLORS: Record<string, string> = {
  PENDING:  'bg-amber-50 text-amber-700',
  CAPTURED: 'bg-green-50 text-green-700',
  FAILED:   'bg-red-50 text-red-700',
  REFUNDED: 'bg-slate-100 text-slate-600',
};

const ORDER_STATUSES = ['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED'];

function fmt(paise: number) {
  return '₹' + (paise / 100).toLocaleString('en-IN');
}

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export default function OrdersPage() {
  const [orders, setOrders]   = useState<Order[]>([]);
  const [stats, setStats]     = useState<Stats>({ total: 0, pending: 0, confirmed: 0, revenue: 0 });
  const [filter, setFilter]   = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const url = filter === 'ALL' ? '/api/orders' : `/api/orders?status=${filter}`;
    const res  = await fetch(url);
    const data = await res.json();
    if (res.ok) {
      setOrders(data.orders ?? []);
      // compute stats from first full load
      if (filter === 'ALL') {
        const all: Order[] = data.orders ?? [];
        setStats({
          total:     data.total,
          pending:   all.filter(o => o.status === 'PENDING').length,
          confirmed: all.filter(o => o.status === 'CONFIRMED').length,
          revenue:   all.filter(o => o.paymentStatus === 'CAPTURED').reduce((s: number, o: Order) => s + o.total, 0),
        });
      }
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  async function updateStatus(orderId: string, status: string) {
    setUpdating(orderId);
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await load();
    setUpdating(null);
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="text-slate-500 text-sm">Manage customer orders from your website.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Orders',    value: stats.total,     icon: ShoppingBag,  color: 'text-blue-600',  bg: 'bg-blue-50' },
          { label: 'Pending',         value: stats.pending,   icon: Clock,        color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Confirmed',       value: stats.confirmed, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Revenue Collected', value: fmt(stats.revenue), icon: Package, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map(s => (
          <div key={s.label} className="card p-4 flex items-center gap-3">
            <div className={`p-2 rounded-lg ${s.bg}`}><s.icon size={18} className={s.color} /></div>
            <div>
              <div className="text-lg font-bold text-slate-900">{s.value}</div>
              <div className="text-xs text-slate-500">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="card">
        <div className="flex gap-1 p-2 border-b border-slate-100 overflow-x-auto">
          {['ALL', ...ORDER_STATUSES].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${filter === s ? 'bg-primary-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {s === 'ALL' ? 'All Orders' : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading orders…</div>
        ) : orders.length === 0 ? (
          <div className="p-16 text-center">
            <ShoppingBag size={40} className="mx-auto text-slate-300 mb-4" />
            <h3 className="font-bold text-slate-700 mb-1">No orders yet</h3>
            <p className="text-slate-400 text-sm">When customers checkout from your website, their orders appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {orders.map(order => {
              const items = Array.isArray(order.items) ? order.items : [];
              const addr  = order.address as any;
              const isExpanded = expanded === order.id;

              return (
                <div key={order.id} className="p-4">
                  {/* Row */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <button
                      onClick={() => setExpanded(isExpanded ? null : order.id)}
                      className="flex items-center gap-2 flex-1 min-w-0 text-left"
                    >
                      <ChevronDown size={16} className={`text-slate-400 flex-shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      <div>
                        <div className="font-bold text-slate-900 text-sm">{order.orderNumber}</div>
                        <div className="text-xs text-slate-500">{timeAgo(order.createdAt)}</div>
                      </div>
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-800 text-sm truncate">{order.customerName}</div>
                      <div className="text-xs text-slate-500">{order.customerPhone}</div>
                    </div>

                    <div className="text-right">
                      <div className="font-bold text-slate-900">{fmt(order.total)}</div>
                      <span className={`badge text-xs ${PAY_COLORS[order.paymentStatus] ?? 'bg-slate-100 text-slate-600'}`}>
                        {order.paymentStatus === 'CAPTURED' ? 'Paid' : order.paymentStatus.charAt(0) + order.paymentStatus.slice(1).toLowerCase()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`badge text-xs ${STATUS_COLORS[order.status] ?? 'bg-slate-100 text-slate-600'}`}>{order.status}</span>
                      <select
                        value={order.status}
                        onChange={e => updateStatus(order.id, e.target.value)}
                        disabled={updating === order.id}
                        className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white cursor-pointer"
                      >
                        {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
                      </select>
                      <a
                        href={`/dashboard/orders/${order.id}/invoice`}
                        target="_blank"
                        rel="noopener"
                        className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-primary-600 border border-slate-200 hover:border-primary-300 rounded-lg px-2 py-1 transition-colors"
                      >
                        <FileText size={12} /> Invoice
                      </a>
                    </div>
                  </div>

                  {/* Expanded details */}
                  {isExpanded && (
                    <div className="mt-4 pl-6 space-y-3">
                      {/* Items */}
                      <div>
                        <div className="text-xs font-semibold text-slate-500 mb-2">ITEMS</div>
                        <div className="space-y-1">
                          {items.map((item: any, i: number) => (
                            <div key={i} className="flex justify-between text-sm">
                              <span className="text-slate-700">{item.name} × {item.qty}</span>
                              <span className="font-semibold">{fmt(item.price * item.qty)}</span>
                            </div>
                          ))}
                          {order.deliveryCharge > 0 && (
                            <div className="flex justify-between text-sm text-slate-500">
                              <span>Delivery</span><span>{fmt(order.deliveryCharge)}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-sm font-bold border-t border-slate-100 pt-1 mt-1">
                            <span>Total</span><span className="text-green-700">{fmt(order.total)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Address */}
                      {addr && (
                        <div>
                          <div className="text-xs font-semibold text-slate-500 mb-1">DELIVERY ADDRESS</div>
                          <div className="text-sm text-slate-700">
                            {addr.line1}, {addr.city}, {addr.state} — {addr.pincode}
                          </div>
                        </div>
                      )}

                      {/* Notes */}
                      {order.notes && (
                        <div>
                          <div className="text-xs font-semibold text-slate-500 mb-1">NOTES</div>
                          <div className="text-sm text-slate-600">{order.notes}</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
