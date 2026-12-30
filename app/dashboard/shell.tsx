'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  LayoutDashboard, Globe, Image, Users, Megaphone,
  BarChart3, CreditCard, Settings, LogOut, Menu, X,
  FileBarChart2, Sparkles, TicketCheck, CalendarDays, CalendarRange, CalendarClock, BookOpen, Gift, Package, ShoppingBag, MessageCircle, Tag,
} from 'lucide-react';
import NotificationBell from './NotificationBell';
import { getSubdomainUrl } from '@/lib/utils';
import { useState } from 'react';

const NAV = [
  { href: '/dashboard',            icon: LayoutDashboard, label: 'Overview' },
  { href: '/dashboard/website',    icon: Globe,           label: 'My Website' },
  { href: '/dashboard/creatives',  icon: Image,           label: 'Creatives' },
  { href: '/dashboard/festivals',  icon: CalendarDays,    label: 'Festivals' },
  { href: '/dashboard/calendar',   icon: CalendarRange,   label: 'Calendar' },
  { href: '/dashboard/schedule',   icon: CalendarClock,   label: 'Schedule' },
  { href: '/dashboard/leads',      icon: Users,           label: 'Leads' },
  { href: '/dashboard/inventory',  icon: Package,         label: 'Inventory' },
  { href: '/dashboard/orders',     icon: ShoppingBag,     label: 'Orders' },
  { href: '/dashboard/contacts',   icon: MessageCircle,   label: 'Contacts' },
  { href: '/dashboard/coupons',    icon: Tag,             label: 'Coupons' },
  { href: '/dashboard/bookings',   icon: BookOpen,        label: 'Bookings' },
  { href: '/dashboard/campaigns',  icon: Megaphone,       label: 'Campaigns' },
  { href: '/dashboard/analytics',  icon: BarChart3,       label: 'Analytics' },
  { href: '/dashboard/reports',    icon: FileBarChart2,   label: 'Reports' },
  { href: '/dashboard/ai',         icon: Sparkles,        label: 'AI Copy' },
  { href: '/dashboard/billing',    icon: CreditCard,      label: 'Billing' },
  { href: '/dashboard/referral',   icon: Gift,            label: 'Refer & Earn' },
  { href: '/dashboard/support',    icon: TicketCheck,     label: 'Support' },
  { href: '/dashboard/settings',   icon: Settings,        label: 'Settings' },
];

export default function DashboardShell({
  children, client, session,
}: {
  children: React.ReactNode;
  client: any;
  session: any;
}) {
  const path = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const plan = client.subscription?.plan ?? 'STARTER';
  const planColors: Record<string, string> = {
    STARTER:      'text-slate-600 bg-slate-100',
    GROWTH:       'text-primary-700 bg-primary-100',
    PROFESSIONAL: 'text-amber-700 bg-amber-100',
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 flex-shrink-0
                        bg-white border-r border-slate-200 flex flex-col transition-transform duration-300
                        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Logo */}
        <div className="flex items-center gap-3 p-5 border-b border-slate-200">
          <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center font-black text-white font-display">G</div>
          <div>
            <div className="text-slate-900 font-bold font-display text-sm">GrowthMark</div>
            <div className="text-slate-400 text-xs">Platform</div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>

        {/* Business card */}
        <div className="mx-3 mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
          <div className="text-slate-900 text-sm font-semibold truncate">{client.businessName}</div>
          <div className="text-slate-400 text-xs">{client.city}, {client.state}</div>
          <div className={`inline-block mt-1.5 text-xs font-bold px-2 py-0.5 rounded-full ${planColors[plan]}`}>
            {plan} Plan
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV.map(item => {
            const active = path === item.href || (item.href !== '/dashboard' && path.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                  ${active
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'}`}>
                <item.icon size={18} className={active ? 'text-primary-600' : ''} />
                {item.label}
                {item.label === 'Leads' && client._leadsCount > 0 && (
                  <span className="ml-auto text-xs bg-primary-600 text-white rounded-full px-1.5 py-0.5">
                    {client._leadsCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-slate-200">
          <div className="flex items-center gap-3 p-3 rounded-xl mb-1">
            <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
              {session.user.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-slate-900 text-xs font-semibold truncate">{session.user.name}</div>
              <div className="text-slate-400 text-xs truncate">{session.user.email}</div>
            </div>
          </div>
          <button onClick={() => signOut({ callbackUrl: '/login' })}
            className="w-full flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-red-500 rounded-lg text-sm transition-colors">
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex-shrink-0 h-16 bg-white border-b border-slate-200 flex items-center px-4 lg:px-6 gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-500 hover:text-slate-700">
            <Menu size={22} />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <NotificationBell />
            <a href={getSubdomainUrl(client.website?.subdomain ?? client.businessSlug)}
              target="_blank" rel="noopener"
              className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-700 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-lg transition-colors">
              <Globe size={13} />
              View Website
            </a>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto dash-content">
          <div className="max-w-7xl mx-auto p-4 lg:p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
