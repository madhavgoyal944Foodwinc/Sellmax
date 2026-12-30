'use client';
import { useState, useEffect } from 'react';
import { CalendarClock, Loader2, X, CalendarDays, Clock, Image } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

type Scheduled = {
  id: string;
  title: string;
  type: string;
  platform: string[];
  fileUrl: string | null;
  thumbnailUrl: string | null;
  scheduledFor: string;
  status: string;
};

const TYPE_LABELS: Record<string, string> = {
  POST: 'Post', STORY: 'Story', REEL_COVER: 'Reel', BANNER: 'Banner',
  FESTIVAL_GREETING: 'Festival', PRODUCT_SHOWCASE: 'Product', OFFER: 'Offer', TESTIMONIAL: 'Testimonial',
};

const PLATFORM_EMOJI: Record<string, string> = {
  instagram: '📸', facebook: '👍', whatsapp: '💬',
};

function groupByDate(items: Scheduled[]) {
  const groups: Record<string, Scheduled[]> = {};
  for (const item of items) {
    const key = item.scheduledFor.slice(0, 10);
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  }
  return groups;
}

function friendlyDate(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00');
  const today   = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);

  if (d.toDateString() === today.toDateString())    return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
}

export default function SchedulePage() {
  const [scheduled, setScheduled] = useState<Scheduled[]>([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<string | null>(null);
  const [showPast, setShowPast] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res  = await fetch('/api/creatives?status=APPROVED');
      const data = await res.json();
      const withSchedule = (data.creatives ?? []).filter((c: any) => c.scheduledFor);
      setScheduled(withSchedule.sort((a: Scheduled, b: Scheduled) =>
        new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime()
      ));
    } catch {
      toast.error('Failed to load schedule');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function removeSchedule(id: string) {
    setRemoving(id);
    try {
      const res = await fetch(`/api/creatives/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unschedule' }),
      });
      if (!res.ok) throw new Error();
      toast.success('Post removed from schedule.');
      setScheduled(prev => prev.filter(s => s.id !== id));
    } catch {
      toast.error('Could not remove post.');
    } finally {
      setRemoving(null);
    }
  }

  const now      = new Date();
  const upcoming = scheduled.filter(s => new Date(s.scheduledFor) >= now);
  const past     = scheduled.filter(s => new Date(s.scheduledFor) < now);

  const upcomingGroups = groupByDate(upcoming);
  const pastGroups     = groupByDate(past.slice().reverse()); // most recent past first

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Post Schedule</h1>
          <p className="text-slate-500 text-sm">Upcoming and past scheduled social media posts.</p>
        </div>
        <Link href="/dashboard/creatives"
          className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
          <CalendarClock size={15} /> Schedule a Post
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-primary-600" />
        </div>
      ) : upcoming.length === 0 && past.length === 0 ? (
        <div className="card p-16 text-center">
          <CalendarDays size={40} className="mx-auto mb-4 text-slate-300" />
          <div className="text-slate-600 font-semibold text-lg mb-2">No posts scheduled yet</div>
          <p className="text-slate-400 text-sm max-w-sm mx-auto mb-6">
            Go to your Creatives, pick an approved post, and click <strong>Schedule Post</strong> to add it here.
          </p>
          <Link href="/dashboard/creatives" className="btn-primary inline-flex items-center gap-2 text-sm px-6 py-2.5">
            <Image size={15} /> Go to Creatives
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Upcoming */}
          {upcoming.length > 0 ? (
            <div>
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
                Upcoming — {upcoming.length} post{upcoming.length !== 1 ? 's' : ''} scheduled
              </h2>
              <div className="space-y-6">
                {Object.entries(upcomingGroups).map(([dateKey, posts]) => (
                  <div key={dateKey}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex-shrink-0 w-2 h-2 rounded-full bg-primary-500" />
                      <span className="font-bold text-slate-900 text-sm">{friendlyDate(dateKey)}</span>
                      <span className="text-xs text-slate-400">{new Date(dateKey + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                    <div className="ml-5 space-y-3">
                      {posts.map(post => (
                        <ScheduleCard key={post.id} post={post} onRemove={removeSchedule} removing={removing} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card p-10 text-center">
              <CalendarDays size={32} className="mx-auto mb-3 text-slate-300" />
              <div className="text-slate-500 font-medium">No upcoming posts scheduled</div>
              <Link href="/dashboard/creatives" className="text-primary-600 text-sm font-semibold hover:underline mt-2 inline-block">
                Schedule a creative →
              </Link>
            </div>
          )}

          {/* Past */}
          {past.length > 0 && (
            <div>
              <button onClick={() => setShowPast(p => !p)}
                className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors">
                {showPast ? '▾' : '▸'} Past posts ({past.length})
              </button>
              {showPast && (
                <div className="mt-4 space-y-6 opacity-60">
                  {Object.entries(pastGroups).map(([dateKey, posts]) => (
                    <div key={dateKey}>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex-shrink-0 w-2 h-2 rounded-full bg-slate-300" />
                        <span className="font-bold text-slate-500 text-sm">{friendlyDate(dateKey)}</span>
                      </div>
                      <div className="ml-5 space-y-3">
                        {posts.map(post => (
                          <ScheduleCard key={post.id} post={post} onRemove={removeSchedule} removing={removing} isPast />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ScheduleCard({ post, onRemove, removing, isPast = false }: {
  post: Scheduled;
  onRemove: (id: string) => void;
  removing: string | null;
  isPast?: boolean;
}) {
  const scheduledTime = new Date(post.scheduledFor);

  return (
    <div className={`card p-4 flex items-center gap-4 group ${isPast ? 'opacity-70' : ''}`}>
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
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <Clock size={11} />
            {scheduledTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </span>
          <span className="text-xs text-slate-400">{TYPE_LABELS[post.type] ?? post.type}</span>
          <div className="flex gap-1">
            {post.platform.map(p => (
              <span key={p} title={p} className="text-sm">{PLATFORM_EMOJI[p] ?? p}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Remove */}
      {!isPast && (
        <button onClick={() => onRemove(post.id)} disabled={removing === post.id}
          className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-slate-300
                     hover:bg-red-50 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
          {removing === post.id ? <Loader2 size={14} className="animate-spin" /> : <X size={14} />}
        </button>
      )}
    </div>
  );
}
