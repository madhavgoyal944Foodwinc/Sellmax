'use client';
import { useState, useEffect, useCallback } from 'react';
import { CalendarDays, Loader2, CheckCircle2, XCircle, Clock, Phone, User, ChevronDown, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

type Booking = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  service: string | null;
  date: string;
  timeSlot: string;
  status: string;
  notes: string | null;
  createdAt: string;
  paymentStatus: string;
  paymentAmount: number;
};

const STATUS_STYLES: Record<string, string> = {
  PENDING:   'bg-amber-50 text-amber-700 border-amber-200',
  CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200',
  COMPLETED: 'bg-green-50 text-green-700 border-green-200',
  CANCELLED: 'bg-red-50 text-red-600 border-red-200',
  NO_SHOW:   'bg-slate-100 text-slate-500 border-slate-200',
};

const NEXT_STATUS: Record<string, string[]> = {
  PENDING:   ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['COMPLETED', 'NO_SHOW', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW:   [],
};

function friendlyDate(dateStr: string) {
  const d       = new Date(dateStr);
  const today   = new Date();
  const tomorrow = new Date(); tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString())    return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

function groupByDate(bookings: Booking[]) {
  const groups: Record<string, Booking[]> = {};
  for (const b of bookings) {
    const key = b.date.slice(0, 10);
    if (!groups[key]) groups[key] = [];
    groups[key].push(b);
  }
  return groups;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading]   = useState(true);
  const [acting, setActing]     = useState<string | null>(null);
  const [view, setView]         = useState<'upcoming' | 'past' | 'all'>('upcoming');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch('/api/bookings');
      const data = await res.json();
      setBookings(data.bookings ?? []);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function updateStatus(id: string, status: string) {
    setActing(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Booking ${status.toLowerCase()}.`);
      load();
    } catch {
      toast.error('Could not update booking.');
    } finally {
      setActing(null);
    }
  }

  const now      = new Date();
  const today    = now.toISOString().slice(0, 10);

  const upcoming = bookings.filter(b => b.date.slice(0, 10) >= today && !['CANCELLED','COMPLETED','NO_SHOW'].includes(b.status));
  const past     = bookings.filter(b => b.date.slice(0, 10) < today || ['CANCELLED','COMPLETED','NO_SHOW'].includes(b.status));

  const displayList = view === 'upcoming' ? upcoming : view === 'past' ? past : bookings;
  const groups      = groupByDate([...displayList].sort((a, b) =>
    view === 'past' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)
  ));

  const todayBookings = bookings.filter(b => b.date.slice(0, 10) === today && !['CANCELLED'].includes(b.status));

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage bookings from your website.</p>
        </div>
        <button onClick={load} className="btn-ghost gap-2 text-sm">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Today alert */}
      {todayBookings.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
          <span className="text-2xl">📅</span>
          <div>
            <div className="font-bold text-green-800">
              {todayBookings.length} appointment{todayBookings.length !== 1 ? 's' : ''} today
            </div>
            <div className="text-green-600 text-xs mt-0.5">
              {todayBookings.map(b => `${b.name} at ${b.timeSlot}`).join(' · ')}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        {(['upcoming', 'past', 'all'] as const).map(v => (
          <button key={v} onClick={() => setView(v)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all
              ${view === v
                ? 'bg-primary-600 text-white shadow-md shadow-primary-600/25'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-primary-300'}`}>
            {v === 'upcoming' ? `Upcoming (${upcoming.length})` : v === 'past' ? `Past (${past.length})` : 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-primary-600" />
        </div>
      ) : displayList.length === 0 ? (
        <div className="card p-16 text-center">
          <CalendarDays size={40} className="mx-auto mb-4 text-slate-300" />
          <div className="text-slate-600 font-semibold text-lg mb-2">
            {view === 'upcoming' ? 'No upcoming appointments' : 'No bookings found'}
          </div>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">
            Customers book appointments directly from your website. They'll appear here instantly.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groups).map(([dateKey, dayBookings]) => (
            <div key={dateKey}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                  dateKey === today ? 'bg-green-500 ring-2 ring-green-200' : 'bg-slate-300'
                }`} />
                <span className="font-bold text-slate-900">{friendlyDate(dateKey + 'T12:00:00')}</span>
                <span className="text-xs text-slate-400">
                  {new Date(dateKey + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
                <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full text-slate-500 font-semibold">
                  {dayBookings.length}
                </span>
              </div>

              <div className="space-y-3 ml-5">
                {dayBookings.map(b => (
                  <div key={b.id} className={`card p-4 flex items-start gap-4 group
                    ${dateKey === today ? 'border-green-200 bg-green-50/20' : ''}`}>
                    {/* Avatar */}
                    <div className="flex-shrink-0 w-11 h-11 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-base">
                      {b.name[0]}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div>
                          <div className="font-bold text-slate-900">{b.name}</div>
                          <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 flex-wrap">
                            <span className="flex items-center gap-1"><Clock size={11} /> {b.timeSlot}</span>
                            <a href={`tel:${b.phone}`} className="flex items-center gap-1 hover:text-primary-600 transition-colors">
                              <Phone size={11} /> {b.phone}
                            </a>
                            {b.service && <span className="text-primary-600 font-medium">{b.service}</span>}
                          </div>
                        </div>
                        <div className="flex gap-2 items-center">
                          <span className={`text-xs font-bold border rounded-full px-2.5 py-1 ${STATUS_STYLES[b.status] ?? STATUS_STYLES.PENDING}`}>
                            {b.status.replace('_', ' ')}
                          </span>
                          {b.paymentStatus === 'CAPTURED' && (
                            <span className="text-xs font-bold bg-green-100 text-green-700 border border-green-200 rounded-full px-2 py-0.5">
                              💳 ₹{(b.paymentAmount / 100).toLocaleString('en-IN')} Paid
                            </span>
                          )}
                          {b.paymentStatus === 'PENDING' && (
                            <span className="text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200 rounded-full px-2 py-0.5">
                              ⏳ Payment Pending
                            </span>
                          )}
                          {b.paymentStatus === 'FAILED' && (
                            <span className="text-xs font-bold bg-red-100 text-red-600 border border-red-200 rounded-full px-2 py-0.5">
                              ❌ Payment Failed
                            </span>
                          )}
                        </div>
                      </div>
                      {b.notes && (
                        <div className="mt-2 text-xs text-slate-500 italic bg-slate-50 rounded-lg px-2.5 py-1.5">{b.notes}</div>
                      )}
                    </div>

                    {/* Actions */}
                    {NEXT_STATUS[b.status]?.length > 0 && (
                      <div className="flex-shrink-0 flex gap-2">
                        {NEXT_STATUS[b.status].map(next => (
                          <button key={next}
                            onClick={() => updateStatus(b.id, next)}
                            disabled={acting === b.id}
                            className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50
                              ${next === 'CONFIRMED'  ? 'bg-blue-600 hover:bg-blue-700 text-white' :
                                next === 'COMPLETED'  ? 'bg-green-600 hover:bg-green-700 text-white' :
                                next === 'NO_SHOW'    ? 'bg-slate-200 hover:bg-slate-300 text-slate-700' :
                                'bg-red-50 hover:bg-red-100 text-red-600 border border-red-200'}`}>
                            {acting === b.id ? '…' : next.replace('_', ' ')}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
