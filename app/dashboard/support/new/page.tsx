'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, Send } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { value: 'WEBSITE_CHANGE',   label: '🌐 Website Change',   desc: 'Update text, photos, hours, or add new content' },
  { value: 'CREATIVE_REQUEST', label: '🎨 Creative Request',  desc: 'Need a poster, story, banner, or festival creative' },
  { value: 'CAMPAIGN_HELP',    label: '📢 Campaign Help',     desc: 'Help with Meta ads, targeting, or budget' },
  { value: 'BILLING',          label: '💳 Billing',           desc: 'Subscription, invoice, or payment question' },
  { value: 'TECHNICAL',        label: '🔧 Technical',         desc: 'Bug, error, or something not working' },
  { value: 'GENERAL',          label: '💬 General',           desc: 'Any other question or request' },
];

const PRIORITIES = [
  { value: 'LOW',    label: 'Low',    cls: 'border-slate-200 text-slate-600' },
  { value: 'MEDIUM', label: 'Medium', cls: 'border-amber-200 text-amber-700 bg-amber-50' },
  { value: 'HIGH',   label: 'High',   cls: 'border-red-200 text-red-700' },
  { value: 'URGENT', label: 'Urgent', cls: 'border-red-500 text-red-800 bg-red-50' },
];

export default function NewTicketPage() {
  const router = useRouter();
  const [category, setCategory] = useState('GENERAL');
  const [priority, setPriority] = useState('MEDIUM');
  const [title,       setTitle]       = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error('Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), description: description.trim(), category, priority }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Ticket raised! Our team will respond shortly.');
      router.push(`/dashboard/support/${data.data.id}`);
    } catch (e: any) {
      toast.error(e.message ?? 'Failed to create ticket. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/support" className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">Raise a Request</h1>
          <p className="text-slate-500 text-sm mt-0.5">Tell us what you need and we'll get it done.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Category */}
        <div className="card p-5 space-y-3">
          <h2 className="font-bold text-slate-900 text-sm">What type of request is this?</h2>
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map(c => (
              <button
                key={c.value}
                type="button"
                onClick={() => setCategory(c.value)}
                className={`text-left p-3 rounded-xl border transition-all ${
                  category === c.value
                    ? 'border-primary-400 bg-primary-50 ring-1 ring-primary-300'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-semibold text-sm text-slate-900">{c.label}</div>
                <div className="text-xs text-slate-500 mt-0.5">{c.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Priority */}
        <div className="card p-5 space-y-3">
          <h2 className="font-bold text-slate-900 text-sm">Priority</h2>
          <div className="flex gap-2">
            {PRIORITIES.map(p => (
              <button
                key={p.value}
                type="button"
                onClick={() => setPriority(p.value)}
                className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${p.cls} ${
                  priority === p.value ? 'ring-2 ring-offset-1 ring-primary-400' : ''
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Title & Description */}
        <div className="card p-5 space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700 block mb-1.5">Request Title *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Update business hours on website"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent"
              maxLength={120}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700 block mb-1.5">Describe your request *</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Please describe what you need in as much detail as possible. Include any specific text, images, or links if relevant."
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent resize-none"
              rows={6}
            />
            <p className="text-xs text-slate-400 mt-1">The more detail you provide, the faster we can help.</p>
          </div>
        </div>

        <div className="flex gap-3">
          <Link href="/dashboard/support" className="btn-secondary text-sm px-5 py-2.5">Cancel</Link>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center gap-2 text-sm px-6 py-2.5 disabled:opacity-50"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            {loading ? 'Submitting…' : 'Submit Request'}
          </button>
        </div>
      </form>
    </div>
  );
}
