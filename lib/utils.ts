import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, startOfMonth, endOfMonth } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(paise: number): string {
  const rupees = paise / 100;
  if (rupees >= 10000000) return `₹${(rupees / 10000000).toFixed(1)}Cr`;
  if (rupees >= 100000)   return `₹${(rupees / 100000).toFixed(1)}L`;
  if (rupees >= 1000)     return `₹${(rupees / 1000).toFixed(1)}K`;
  return `₹${rupees.toLocaleString('en-IN')}`;
}

export function formatINRFull(paise: number): string {
  const rupees = paise / 100;
  return `₹${rupees.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export function formatDate(date: Date | string): string {
  return format(new Date(date), 'dd MMM yyyy');
}

export function formatDateTime(date: Date | string): string {
  return format(new Date(date), 'dd MMM yyyy, hh:mm a');
}

export function timeAgo(date: Date | string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function getCurrentMonthRange() {
  const now = new Date();
  return { start: startOfMonth(now), end: endOfMonth(now) };
}

export function getMonthYear(month: number, year: number): string {
  return format(new Date(year, month - 1), 'MMMM yyyy');
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function maskPhone(phone: string): string {
  if (phone.length < 4) return phone;
  return phone.slice(0, -4).replace(/\d/g, '*') + phone.slice(-4);
}

export function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  const masked = user[0] + '***' + user[user.length - 1];
  return `${masked}@${domain}`;
}

export function getSubdomainUrl(slug: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? '';
  const domain = process.env.NEXT_PUBLIC_PLATFORM_DOMAIN ?? 'growthmark.in';
  // Dev: subdomain DNS not set up → use path-based routing on localhost
  if (appUrl.includes('localhost') || appUrl.includes('127.0.0.1')) {
    return `${appUrl}/sites/${slug}`;
  }
  return `https://${slug}.${domain}`;
}

export function categoryLabel(cat: string): string {
  const labels: Record<string, string> = {
    CLOTHING: 'Clothing Store',
    RESTAURANT: 'Restaurant / Café',
    SALON_SPA: 'Salon & Spa',
    JEWELLERY: 'Jewellery Store',
    REAL_ESTATE: 'Real Estate',
    COACHING: 'Coaching Institute',
    CLINIC: 'Clinic / Doctor',
    FURNITURE: 'Furniture Store',
    MANUFACTURER: 'Manufacturer',
    WHOLESALER: 'Wholesaler',
    ELECTRONICS: 'Electronics',
    PHARMACY: 'Pharmacy',
    GYM_FITNESS: 'Gym / Fitness',
    EVENTS: 'Events',
    OTHER: 'Other',
  };
  return labels[cat] ?? cat;
}

export function planLabel(plan: string): string {
  return { STARTER: 'Starter', GROWTH: 'Growth', PROFESSIONAL: 'Professional' }[plan] ?? plan;
}

export function statusColor(status: string): string {
  const colors: Record<string, string> = {
    ACTIVE: 'bg-green-100 text-green-800',
    PENDING_APPROVAL: 'bg-yellow-100 text-yellow-800',
    APPROVED: 'bg-blue-100 text-blue-800',
    PUBLISHED: 'bg-green-100 text-green-800',
    REJECTED: 'bg-red-100 text-red-800',
    DRAFT: 'bg-gray-100 text-gray-800',
    NEW: 'bg-purple-100 text-purple-800',
    CONTACTED:      'bg-blue-100 text-blue-800',
    QUALIFIED:      'bg-indigo-100 text-indigo-800',
    PROPOSAL_SENT:  'bg-amber-100 text-amber-800',
    CONVERTED:      'bg-green-100 text-green-800',
    LOST:           'bg-red-100 text-red-800',
    JUNK:           'bg-slate-100 text-slate-500',
    TRIAL: 'bg-yellow-100 text-yellow-800',
    CANCELLED: 'bg-red-100 text-red-800',
    PAST_DUE: 'bg-orange-100 text-orange-800',
    CAPTURED: 'bg-green-100 text-green-800',
    FAILED: 'bg-red-100 text-red-800',
  };
  return colors[status] ?? 'bg-gray-100 text-gray-800';
}

export function apiError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export function apiOk(data: unknown, status = 200) {
  return Response.json(data, { status });
}
