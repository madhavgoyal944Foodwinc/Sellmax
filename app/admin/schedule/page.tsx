'use client';
import { useState, useEffect } from 'react';
import { CalendarClock, Loader2, CheckCircle2, X, Image, ExternalLink, Clock, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

type ScheduledCreative = {
  id: string;
  title: string;
  type: string;
  platform: string[];
  fileUrl: string | null;
  thumbnailUrl: string | null;
  scheduledFor: string;
  status: string;
  client: { id: string; businessName: string; businessSlug: string; logoUrl: string | null };
};

const PLATFORM_EMOJI: Record<string, string> = {
  instagram: '📸', facebook: '👍', whatsapp: '💬',
};

function groupByDate(items: ScheduledCreative[]) {
  const groups: Record<string, ScheduledCreative[]> = {};
  for (const item of items) {
    const key = item.scheduledFor.slice(0, 10);
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  }
  return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
}

function friendlyDate(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00');
  const today    = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString())    return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
}

export default function AdminSchedulePage() {
  const [scheduled, setScheduled] = useState<ScheduledCreative[]>([]);
  const [loading, setLoading]     = useState(true);
  const [acting, setActing]       = useState<string | null>(null);
  const [filter, setFilter]       = useState<'upcoming' | 'today' | 'all'>('upcoming');

  async function load() {
    setLoading(true);
    try {
      const res  = await fetch(`/api/admin/schedule?filter=${filter}`);
      const data = await res.json();
      setScheduled(data.creatives ?? []);
    } catch {
      toast.error('Failed to load schedule');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [filter]);

  async function act(id: string, action: 'mark_posted' | 'unschedule') {
    setActing(id);
    try {
      const res = await fetch('/api/admin/schedule', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      });
      if (!res.ok) throw new Error();
      toast.success(action === 'mark_posted' ? 'Marked as posted!' : 'Schedule removed.');
      load();
    } catch {
      toast.error('Action failed.');
    } finally {
      setActing(null);
    }
  }

  const groups    = groupByDate(scheduled);
  const todayKey  = new Date().toISOString().slice(0, 10);
  const todayPosts = scheduled.filter(s => s.scheduledFor.slice(0, 10) === todayKey);

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">Post Schedule</h1>
          <p className="text-slate-500 text-sm mt-0.5">All client posts scheduled for social media.</p>
        </div>
        <button onClick={load} className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-slate-500">
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Today alert */}
      {todayPosts.length > 0 && filter !== 'today' && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <span className="text-2xl">📅</span>
          <div className="flex-1">
            <div className="font-bold text-amber-800">
              {todayPosts.length} post{todayPosts.length !== 1 ? 's' : ''} to publish today
            </div>
            <div className="text-amber-600 text-xs mt-0.5">
              {todayPosts.map(p => `${p.client.businessName} — ${p.title}`).join(' · ')}
            </div>
          </div>
          <button onClick={() => setFilter('today')}
            className="bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-amber-600 transition-colors">
            Show Today
          </button>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2">
        {(['upcoming', 'today', 'all'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all capitalize
              ${filter === f
                ? 'bg-primary-600 text-white shadow-md shadow-primary-600/25'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-primary-300'}`}>
            {f === 'upcoming' ? 'Upcoming' : f === 'today' ? `Today${todayPosts.length > 0 ? ` (${todayPosts.length})` : ''}` : 'All'}
          </button>
        ))}
        <div className="ml-auto text-xs text-slate-400 self-center">
          {scheduled.length} post{scheduled.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-primary-600" />
        </div>
      ) : scheduled.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
          <CalendarClock size={40} className="mx-auto mb-4 text-slate-300" />
          <div className="text-slate-600 font-semibold text-lg mb-2">No scheduled posts</div>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">
            Clients schedule posts from their creatives dashboard. They'll appear here once scheduled.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map(([dateKey, posts]) => (
            <div key={dateKey}>
              {/* Date header */}
              <div className="flex items-center gap-3 mb-3">
                <div className={`flex-shrink-0 w-2.5 h-2.5 rounded-full ${
                  dateKey === todayKey ? 'bg-amber-500 ring-2 ring-amber-200' : 'bg-primary-400'
                }`} />
                <span className="font-bold text-slate-900">
                  {friendlyDate(dateKey)}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(dateKey + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
                <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-semibold">
                  {posts.length} post{posts.length !== 1 ? 's' : ''}
                </span>
              </div>

              {/* Post cards */}
              <div className="space-y-3 ml-5">
                {posts.map(post => (
                  <div key={post.id}
                    className={`bg-white rounded-2xl border p-4 flex items-center gap-4 group
                      ${dateKey === todayKey ? 'border-amber-200 bg-amber-50/30' : 'border-slate-200'}`}>

                    {/* Thumbnail */}
                    <div className="flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden bg-slate-100">
                      {post.thumbnailUrl || post.fileUrl ? (
                        <img src={post.thumbnailUrl ?? post.fileUrl!} alt={post.title}
                          className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary-400 to-blue-600 flex items-center justify-center">
                          <Image size={20} className="text-white" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-900 text-sm truncate">{post.title}</div>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        {/* Client */}
                        <div className="flex items-center gap-1.5">
                          {post.client.logoUrl ? (
                            <img src={post.client.logoUrl} alt="" className="w-4 h-4 rounded-full object-cover" />
                          ) : (
                            <div className="w-4 h-4 rounded-full bg-primary-200 flex items-center justify-center text-primary-700 text-xs font-bold">
                              {post.client.businessName[0]}
                            </div>
                          )}
                          <span className="text-xs text-slate-600 font-medium">{post.client.businessName}</span>
                        </div>
                        {/* Time */}
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock size={11} />
                          {new Date(post.scheduledFor).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {/* Platforms */}
                        <div className="flex gap-0.5">
                          {post.platform.map(p => (
                            <span key={p} title={p} className="text-sm">{PLATFORM_EMOJI[p] ?? p}</span>
                          ))}
                        </div>
                        {/* File link */}
                        {post.fileUrl && (
                          <a href={post.fileUrl} target="_blank" rel="noopener"
                            className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-0.5 font-medium">
                            Open file <ExternalLink size={10} />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex-shrink-0 flex items-center gap-2">
                      <Link href={`/admin/clients/${post.client.id}`}
                        className="text-xs text-slate-400 hover:text-primary-600 font-medium transition-colors hidden group-hover:block">
                        Client →
                      </Link>
                      <button
                        onClick={() => act(post.id, 'unschedule')}
                        disabled={!!acting}
                        title="Remove from schedule"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors">
                        {acting === post.id ? <Loader2 size={14} className="animate-spin" /> : <X size={14} />}
                      </button>
                      <button
                        onClick={() => act(post.id, 'mark_posted')}
                        disabled={!!acting}
                        title="Mark as posted"
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-50">
                        {acting === post.id
                          ? <Loader2 size={12} className="animate-spin" />
                          : <CheckCircle2 size={12} />}
                        Posted
                      </button>
                    </div>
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
