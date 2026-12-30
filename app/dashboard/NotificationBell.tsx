'use client';
import { useState, useEffect, useRef } from 'react';
import { Bell, Users, Image, X, ArrowRight } from 'lucide-react';
import Link from 'next/link';

type NotifItem = {
  id: string;
  type: string;
  message: string;
  href: string;
  createdAt: string;
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationBell() {
  const [open,  setOpen]  = useState(false);
  const [count, setCount] = useState(0);
  const [items, setItems] = useState<NotifItem[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/client/notifications')
      .then(r => r.json())
      .then(d => { setCount(d.count ?? 0); setItems(d.items ?? []); })
      .catch(() => {});
  }, []);

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
        aria-label="Notifications">
        <Bell size={18} />
        {count > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <span className="font-bold text-slate-900 text-sm">Notifications</span>
            <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-700">
              <X size={15} />
            </button>
          </div>

          {/* Items */}
          {items.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <Bell size={24} className="mx-auto text-slate-200 mb-2" />
              <p className="text-slate-400 text-sm">You're all caught up!</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {items.map(item => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-start gap-3 px-4 py-3.5 hover:bg-slate-50 transition-colors">
                  <div className={`p-1.5 rounded-lg flex-shrink-0 mt-0.5 ${
                    item.type === 'NEW_LEAD'        ? 'bg-green-50 text-green-600' :
                    item.type === 'CREATIVE_PENDING' ? 'bg-amber-50 text-amber-600' :
                    'bg-primary-50 text-primary-600'
                  }`}>
                    {item.type === 'NEW_LEAD'
                      ? <Users size={13} />
                      : <Image size={13} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-800 text-sm leading-snug">{item.message}</p>
                    <p className="text-slate-400 text-xs mt-0.5">{timeAgo(item.createdAt)}</p>
                  </div>
                  <ArrowRight size={12} className="text-slate-300 flex-shrink-0 mt-1" />
                </Link>
              ))}
            </div>
          )}

          {/* Footer */}
          <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50">
            <Link href="/dashboard/leads" onClick={() => setOpen(false)}
              className="text-xs text-primary-600 font-semibold hover:text-primary-700">
              View all leads →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
