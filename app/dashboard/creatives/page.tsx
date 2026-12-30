'use client';
import { useState, useEffect, useCallback } from 'react';
import { Image, Download, ThumbsUp, ThumbsDown, RefreshCw, Loader2, Plus, X, CheckCircle2, CalendarClock, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { statusColor, timeAgo } from '@/lib/utils';

type Creative = {
  id: string; title: string; type: string; status: string;
  fileUrl: string | null; thumbnailUrl: string | null;
  platform: string[]; month: number; year: number;
  createdAt: string; festivalName?: string;
  scheduledFor?: string | null;
};

const TYPE_LABELS: Record<string, string> = {
  POST: 'Instagram Post', STORY: 'Instagram Story', REEL_COVER: 'Reel Cover',
  BANNER: 'Ad Banner', VIDEO: 'Video', FESTIVAL_GREETING: 'Festival',
  PRODUCT_SHOWCASE: 'Product', TESTIMONIAL: 'Testimonial', OFFER: 'Offer',
};

const FILTER_OPTS = [
  { value: '', label: 'All Creatives' },
  { value: 'PENDING_APPROVAL', label: 'Pending Approval' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'REJECTED', label: 'Rejected' },
];

const GRADIENTS = [
  'from-primary-500 to-blue-600', 'from-amber-400 to-red-500',
  'from-green-500 to-teal-600', 'from-pink-500 to-purple-600',
  'from-indigo-500 to-primary-600', 'from-orange-400 to-pink-600',
];

const CREATIVE_TYPES = [
  { value: 'POST',              label: 'Instagram Post' },
  { value: 'STORY',             label: 'Instagram Story' },
  { value: 'REEL_COVER',        label: 'Reel Cover' },
  { value: 'BANNER',            label: 'Ad Banner' },
  { value: 'FESTIVAL_GREETING', label: 'Festival Greeting' },
  { value: 'PRODUCT_SHOWCASE',  label: 'Product Showcase' },
  { value: 'OFFER',             label: 'Offer / Sale' },
  { value: 'TESTIMONIAL',       label: 'Testimonial' },
  { value: 'VIDEO',             label: 'Short Video' },
];

const PLATFORMS = ['instagram', 'facebook', 'whatsapp'];

export default function CreativesPage() {
  const [creatives, setCreatives] = useState<Creative[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [acting, setActing] = useState<string | null>(null);
  const [rejectModal, setRejectModal] = useState<{ id: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [scheduleModal, setScheduleModal] = useState<Creative | null>(null);
  const [schedDate, setSchedDate] = useState('');
  const [schedTime, setSchedTime] = useState('09:00');
  const [schedPlatforms, setSchedPlatforms] = useState<string[]>(['instagram', 'facebook']);

  // Creative request modal state
  const [showRequest, setShowRequest]   = useState(false);
  const [reqType,     setReqType]       = useState('POST');
  const [reqPlatforms, setReqPlatforms] = useState(['instagram', 'facebook']);
  const [reqTitle,    setReqTitle]      = useState('');
  const [reqBrief,    setReqBrief]      = useState('');
  const [reqDeadline, setReqDeadline]   = useState('');
  const [submitting,  setSubmitting]    = useState(false);

  function togglePlatform(p: string) {
    setReqPlatforms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
  }

  async function submitRequest() {
    if (!reqBrief.trim()) { toast.error('Please describe what you need.'); return; }
    setSubmitting(true);
    try {
      const res = await fetch('/api/creatives', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: reqType, platform: reqPlatforms, title: reqTitle, brief: reqBrief, deadline: reqDeadline }),
      });
      if (!res.ok) throw new Error();
      toast.success('Request submitted! Our team will get started.');
      setShowRequest(false);
      setReqBrief(''); setReqTitle(''); setReqDeadline(''); setReqType('POST'); setReqPlatforms(['instagram', 'facebook']);
      fetchCreatives();
    } catch {
      toast.error('Could not submit request. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const fetchCreatives = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/creatives${filter ? `?status=${filter}` : ''}`);
      const data = await res.json();
      setCreatives(data.creatives ?? []);
    } catch {
      toast.error('Failed to load creatives');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchCreatives(); }, [fetchCreatives]);

  async function approve(id: string) {
    setActing(id);
    try {
      const res = await fetch(`/api/creatives/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve' }),
      });
      if (!res.ok) throw new Error();
      toast.success('Creative approved!');
      fetchCreatives();
    } catch {
      toast.error('Could not approve creative');
    } finally {
      setActing(null);
    }
  }

  async function reject(id: string, reason: string) {
    setActing(id);
    try {
      const res = await fetch(`/api/creatives/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reject', reason }),
      });
      if (!res.ok) throw new Error();
      toast.success('Creative rejected — we\'ll revise it.');
      setRejectModal(null);
      setRejectReason('');
      fetchCreatives();
    } catch {
      toast.error('Could not reject creative');
    } finally {
      setActing(null);
    }
  }

  async function scheduleCreative(creative: Creative) {
    if (!schedDate) { toast.error('Pick a date.'); return; }
    setActing(creative.id);
    try {
      const iso = new Date(`${schedDate}T${schedTime}:00`).toISOString();
      const res = await fetch(`/api/creatives/${creative.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'schedule', scheduledFor: iso, platforms: schedPlatforms }),
      });
      if (!res.ok) throw new Error();
      toast.success('Post scheduled!');
      setScheduleModal(null);
      fetchCreatives();
    } catch {
      toast.error('Could not schedule post.');
    } finally {
      setActing(null);
    }
  }

  async function unschedule(id: string) {
    setActing(id);
    try {
      const res = await fetch(`/api/creatives/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unschedule' }),
      });
      if (!res.ok) throw new Error();
      toast.success('Schedule removed.');
      fetchCreatives();
    } catch {
      toast.error('Could not remove schedule.');
    } finally {
      setActing(null);
    }
  }

  const pending = creatives.filter(c => c.status === 'PENDING_APPROVAL');
  const others  = creatives.filter(c => c.status !== 'PENDING_APPROVAL');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Creatives</h1>
          <p className="text-slate-500 text-sm mt-0.5">Review, approve and download your marketing creatives.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchCreatives} className="btn-ghost gap-2 text-sm">
            <RefreshCw size={15} /> Refresh
          </button>
          <button onClick={() => setShowRequest(true)}
            className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
            <Plus size={15} /> Request Creative
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTER_OPTS.map(opt => (
          <button key={opt.value} onClick={() => setFilter(opt.value)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all
              ${filter === opt.value
                ? 'bg-primary-600 text-white shadow-md shadow-primary-600/25'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-primary-300'}`}>
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden border border-slate-200">
              <div className="skeleton aspect-square" />
              <div className="p-3 space-y-2">
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Pending approval section */}
          {pending.length > 0 && !filter && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                  {pending.length} Awaiting Your Approval
                </span>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {pending.map((c, i) => (
                  <CreativeCard key={c.id} creative={c} gradient={GRADIENTS[i % GRADIENTS.length]}
                    acting={acting} onApprove={approve} onReject={id => setRejectModal({ id })}
                    onSchedule={c => { setScheduleModal(c); setSchedDate(''); setSchedTime('09:00'); setSchedPlatforms(c.platform.length ? c.platform : ['instagram','facebook']); }}
                    onUnschedule={unschedule} />
                ))}
              </div>
              {others.length > 0 && <hr className="my-6 border-slate-200" />}
            </div>
          )}

          {/* Other creatives */}
          {(filter ? creatives : others).length === 0 ? (
            <div className="card p-12 text-center">
              <Image size={40} className="mx-auto mb-3 text-slate-300" />
              <div className="text-slate-500 font-medium">No creatives found</div>
              <div className="text-slate-400 text-sm mt-1">
                {filter ? 'No creatives with this status.' : 'Your first creatives are being prepared by our team.'}
              </div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(filter ? creatives : others).map((c, i) => (
                <CreativeCard key={c.id} creative={c} gradient={GRADIENTS[i % GRADIENTS.length]}
                  acting={acting} onApprove={approve} onReject={id => setRejectModal({ id })}
                  onSchedule={c => { setScheduleModal(c); setSchedDate(''); setSchedTime('09:00'); setSchedPlatforms(c.platform.length ? c.platform : ['instagram','facebook']); }}
                  onUnschedule={unschedule} />
              ))}
            </div>
          )}
        </>
      )}

      {/* Request Creative Modal */}
      {showRequest && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-slide-up overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Request a Creative</h3>
                <p className="text-slate-500 text-sm mt-0.5">Brief our team — we'll design and upload it for your approval.</p>
              </div>
              <button onClick={() => setShowRequest(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Creative type */}
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-2">Creative Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {CREATIVE_TYPES.map(t => (
                    <button key={t.value} type="button" onClick={() => setReqType(t.value)}
                      className={`text-xs font-semibold py-2 px-2 rounded-lg border transition-all text-center ${
                        reqType === t.value
                          ? 'border-primary-400 bg-primary-50 text-primary-700 ring-1 ring-primary-300'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Platforms */}
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-2">Platforms</label>
                <div className="flex gap-2">
                  {PLATFORMS.map(p => (
                    <button key={p} type="button" onClick={() => togglePlatform(p)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border capitalize transition-all ${
                        reqPlatforms.includes(p)
                          ? 'border-primary-400 bg-primary-50 text-primary-700'
                          : 'border-slate-200 text-slate-500 hover:border-slate-300'
                      }`}>
                      {reqPlatforms.includes(p) && <CheckCircle2 size={11} />}
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-1.5">Creative Title (optional)</label>
                <input type="text" value={reqTitle} onChange={e => setReqTitle(e.target.value)}
                  placeholder="e.g. Diwali Sale Offer Post"
                  className="input text-sm" maxLength={80} />
              </div>

              {/* Brief */}
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-1.5">What do you need? *</label>
                <textarea value={reqBrief} onChange={e => setReqBrief(e.target.value)} rows={4}
                  placeholder="Describe the creative in detail. Include any specific text, offer details, colours, style, or reference images you have in mind."
                  className="input resize-none text-sm" />
                <p className="text-xs text-slate-400 mt-1">The more detail you give, the better the result.</p>
              </div>

              {/* Deadline */}
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-1.5">Needed by (optional)</label>
                <input type="date" value={reqDeadline} onChange={e => setReqDeadline(e.target.value)}
                  className="input text-sm w-auto" />
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-slate-100">
              <button onClick={() => setShowRequest(false)}
                className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors text-sm">
                Cancel
              </button>
              <button onClick={submitRequest} disabled={submitting || !reqBrief.trim()}
                className="flex-1 py-2.5 btn-primary flex items-center justify-center gap-2 text-sm disabled:opacity-50">
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                {submitting ? 'Submitting…' : 'Submit Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule modal */}
      {scheduleModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <CalendarClock size={18} className="text-primary-600" /> Schedule Post
                </h3>
                <p className="text-slate-500 text-xs mt-0.5 truncate max-w-[260px]">{scheduleModal.title}</p>
              </div>
              <button onClick={() => setScheduleModal(null)} className="text-slate-400 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-1.5">Date *</label>
                  <input type="date" value={schedDate} onChange={e => setSchedDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="input text-sm w-full" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-1.5">Time</label>
                  <input type="time" value={schedTime} onChange={e => setSchedTime(e.target.value)}
                    className="input text-sm w-full" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-1.5">Platforms</label>
                <div className="flex gap-2 flex-wrap">
                  {PLATFORMS.map(p => (
                    <button key={p} type="button" onClick={() => setSchedPlatforms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border capitalize transition-all ${
                        schedPlatforms.includes(p) ? 'border-primary-400 bg-primary-50 text-primary-700' : 'border-slate-200 text-slate-500'
                      }`}>
                      {schedPlatforms.includes(p) && <CheckCircle2 size={10} />} {p}
                    </button>
                  ))}
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-800">
                <strong>Note:</strong> This marks the creative for posting. Our team will post it at the scheduled time.
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t border-slate-100">
              <button onClick={() => setScheduleModal(null)}
                className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 text-sm">
                Cancel
              </button>
              <button
                onClick={() => scheduleCreative(scheduleModal)}
                disabled={!schedDate || !!acting}
                className="flex-1 py-2.5 btn-primary flex items-center justify-center gap-2 text-sm disabled:opacity-50">
                {acting === scheduleModal.id
                  ? <Loader2 size={14} className="animate-spin" />
                  : <CalendarClock size={14} />}
                Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-slide-up">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Reject Creative</h3>
            <p className="text-slate-500 text-sm mb-4">Tell us what to change and we'll revise it.</p>
            <textarea
              value={rejectReason} onChange={e => setRejectReason(e.target.value)}
              className="input resize-none h-24"
              placeholder="e.g. Wrong brand colours, change the headline text, use a different image..." />
            <div className="flex gap-3 mt-4">
              <button onClick={() => { setRejectModal(null); setRejectReason(''); }}
                className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button onClick={() => reject(rejectModal.id, rejectReason)}
                disabled={!rejectReason || acting === rejectModal.id}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl
                           disabled:opacity-50 flex items-center justify-center gap-2 transition-colors">
                {acting === rejectModal.id && <Loader2 size={16} className="animate-spin" />}
                Send Feedback
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CreativeCard({ creative, gradient, acting, onApprove, onReject, onSchedule, onUnschedule }: {
  creative: Creative;
  gradient: string;
  acting: string | null;
  onApprove:    (id: string) => void;
  onReject:     (id: string) => void;
  onSchedule:   (c: Creative) => void;
  onUnschedule: (id: string) => void;
}) {
  const isActing = acting === creative.id;

  return (
    <div className="card overflow-hidden group hover:shadow-md transition-shadow">
      {/* Preview */}
      <div className="relative aspect-square bg-slate-100 overflow-hidden">
        {creative.thumbnailUrl || creative.fileUrl ? (
          <img src={creative.thumbnailUrl ?? creative.fileUrl!} alt={creative.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}>
            <div className="text-white text-center p-4">
              <div className="text-xs font-bold opacity-80 mb-1">{TYPE_LABELS[creative.type] ?? creative.type}</div>
              <div className="text-sm font-black">{creative.festivalName ?? 'Creative'}</div>
            </div>
          </div>
        )}
        {/* Platform badges */}
        <div className="absolute top-2 left-2 flex gap-1">
          {creative.platform.map(p => (
            <span key={p} className="text-xs bg-black/50 text-white px-1.5 py-0.5 rounded font-medium backdrop-blur-sm capitalize">
              {p}
            </span>
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <div className="text-sm font-semibold text-slate-900 truncate">{creative.title}</div>
            <div className="text-xs text-slate-400 mt-0.5">{timeAgo(new Date(creative.createdAt))}</div>
          </div>
          <span className={`badge text-xs whitespace-nowrap ${statusColor(creative.status)}`}>
            {creative.status.replace(/_/g, ' ')}
          </span>
        </div>

        {/* Actions */}
        {creative.status === 'PENDING_APPROVAL' && (
          <div className="flex gap-2 mt-2">
            <button onClick={() => onApprove(creative.id)} disabled={isActing}
              className="flex-1 flex items-center justify-center gap-1 py-2 bg-green-600 hover:bg-green-700
                         text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-50">
              {isActing ? <Loader2 size={12} className="animate-spin" /> : <ThumbsUp size={12} />}
              Approve
            </button>
            <button onClick={() => onReject(creative.id)} disabled={isActing}
              className="flex-1 flex items-center justify-center gap-1 py-2 bg-red-50 hover:bg-red-100
                         text-red-700 text-xs font-bold rounded-lg transition-colors border border-red-200 disabled:opacity-50">
              <ThumbsDown size={12} />
              Revise
            </button>
          </div>
        )}
        {creative.status === 'APPROVED' && (
          <div className="mt-2 space-y-1.5">
            {creative.scheduledFor ? (
              <div className="flex items-center justify-between bg-primary-50 rounded-lg px-2.5 py-1.5 text-xs">
                <span className="text-primary-700 font-medium flex items-center gap-1">
                  <Clock size={11} />
                  {new Date(creative.scheduledFor).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  {' '}at {new Date(creative.scheduledFor).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <button onClick={() => onUnschedule(creative.id)} disabled={isActing}
                  className="text-slate-400 hover:text-red-500 transition-colors">
                  <X size={11} />
                </button>
              </div>
            ) : (
              <button onClick={() => onSchedule(creative)}
                className="w-full flex items-center justify-center gap-1 py-1.5 bg-primary-50 hover:bg-primary-100
                           text-primary-700 text-xs font-semibold rounded-lg transition-colors border border-primary-200">
                <CalendarClock size={11} /> Schedule Post
              </button>
            )}
          </div>
        )}
        {(creative.status === 'APPROVED' || creative.status === 'PUBLISHED') && creative.fileUrl && (
          <div className="flex gap-1.5 mt-1.5">
            <a href={creative.fileUrl} download target="_blank" rel="noopener"
              className="flex-1 flex items-center justify-center gap-1 py-2 bg-slate-100 hover:bg-slate-200
                         text-slate-700 text-xs font-semibold rounded-lg transition-colors">
              <Download size={11} />
              Download
            </a>
            <a href={`https://wa.me/?text=${encodeURIComponent(`Check out our latest creative! ${creative.fileUrl}`)}`}
              target="_blank" rel="noopener"
              className="flex items-center justify-center gap-1 px-2 py-2 bg-[#25D366]/10 hover:bg-[#25D366]/20
                         text-[#128C7E] text-xs font-semibold rounded-lg transition-colors"
              title="Share on WhatsApp">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Share
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
