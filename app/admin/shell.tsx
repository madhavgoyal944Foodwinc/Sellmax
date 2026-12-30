'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { LayoutDashboard, Users, Image, Megaphone, CreditCard, Settings, LogOut, Shield, Globe, Mail, TicketCheck, CalendarClock, BarChart3 } from 'lucide-react';

const NAV = [
  { href: '/admin',            icon: LayoutDashboard, label: 'Overview' },
  { href: '/admin/analytics',  icon: BarChart3,       label: 'Analytics' },
  { href: '/admin/clients',    icon: Users,           label: 'Clients' },
  { href: '/admin/websites',   icon: Globe,           label: 'Websites' },
  { href: '/admin/creatives',  icon: Image,           label: 'Creatives Queue' },
  { href: '/admin/schedule',   icon: CalendarClock,   label: 'Post Schedule' },
  { href: '/admin/campaigns',  icon: Megaphone,       label: 'Campaigns' },
  { href: '/admin/tickets',    icon: TicketCheck,     label: 'Support Tickets' },
  { href: '/admin/email',      icon: Mail,            label: 'Bulk Email' },
  { href: '/admin/billing',    icon: CreditCard,      label: 'Billing' },
  { href: '/admin/settings',   icon: Settings,        label: 'Settings' },
];

export default function AdminShell({ children, session }: { children: React.ReactNode; session: any }) {
  const path = usePathname();
  return (
    <div className="flex h-screen bg-slate-50">
      <aside className="w-60 bg-white border-r border-slate-200 flex flex-col flex-shrink-0">
        <div className="flex items-center gap-3 p-5 border-b border-slate-200">
          <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center font-black text-white font-display">S</div>
          <div>
            <div className="text-slate-900 font-bold font-display text-sm">GrowthMark</div>
            <div className="flex items-center gap-1 text-xs text-amber-600 font-semibold"><Shield size={10} /> Admin</div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {NAV.map(item => {
            const active = path === item.href || (item.href !== '/admin' && path.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                  ${active
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'}`}>
                <item.icon size={16} className={active ? 'text-primary-600' : ''} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-slate-200">
          <div className="flex items-center gap-2 px-3 py-2 mb-1">
            <div className="w-7 h-7 bg-amber-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
              {session.user.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-slate-900 text-xs font-semibold truncate">{session.user.name}</div>
              <div className="text-slate-400 text-xs">{session.user.role}</div>
            </div>
          </div>
          <button onClick={() => signOut({ callbackUrl: '/login' })}
            className="w-full flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-red-500 rounded-lg text-sm transition-colors">
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-6">{children}</div>
      </main>
    </div>
  );
}
