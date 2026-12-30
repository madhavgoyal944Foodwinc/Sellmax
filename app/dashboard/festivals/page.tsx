'use client';
import { useState } from 'react';
import { CalendarDays, Sparkles, X, Plus, Loader2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

type Festival = {
  name: string;
  date: Date;
  emoji: string;
  category: 'religious' | 'national' | 'commercial' | 'seasonal';
  description: string;
};

const CAT_STYLE: Record<string, string> = {
  religious:  'bg-orange-50  text-orange-700  border-orange-200',
  national:   'bg-green-50   text-green-700   border-green-200',
  commercial: 'bg-pink-50    text-pink-700    border-pink-200',
  seasonal:   'bg-blue-50    text-blue-700    border-blue-200',
};

const CAT_BADGE: Record<string, string> = {
  religious:  'bg-orange-100 text-orange-700',
  national:   'bg-green-100  text-green-700',
  commercial: 'bg-pink-100   text-pink-700',
  seasonal:   'bg-blue-100   text-blue-700',
};

// Major Indian festivals — 2026-12 through 2027-12
// Variable Hindu/Muslim dates are best estimates for 2027
const FESTIVALS: Festival[] = [
  { name: 'Christmas',         date: new Date(2026, 11, 25), emoji: '🎄', category: 'commercial',  description: 'Christmas shopping & gifting season' },
  { name: "New Year's Eve",    date: new Date(2026, 11, 31), emoji: '🎉', category: 'commercial',  description: 'New Year celebrations and offers' },
  { name: "New Year's Day",    date: new Date(2027, 0,  1),  emoji: '🥂', category: 'commercial',  description: 'New Year greetings and new beginnings' },
  { name: 'Lohri',             date: new Date(2027, 0, 13),  emoji: '🔥', category: 'seasonal',    description: 'Harvest festival, celebrated in North India' },
  { name: 'Makar Sankranti',   date: new Date(2027, 0, 14),  emoji: '🪁', category: 'religious',   description: 'Sun festival — kites, til-gur & harvest' },
  { name: 'Pongal',            date: new Date(2027, 0, 14),  emoji: '🍚', category: 'religious',   description: 'South India harvest thanksgiving festival' },
  { name: 'Republic Day',      date: new Date(2027, 0, 26),  emoji: '\u{1F1EE}\u{1F1F3}', category: 'national',  description: 'India Republic Day — patriotic creatives' },
  { name: "Valentine's Day",   date: new Date(2027, 1, 14),  emoji: '❤️', category: 'commercial',  description: 'Gifts, roses & couple offers' },
  { name: 'Mahashivratri',     date: new Date(2027, 1, 26),  emoji: '🕉️', category: 'religious',   description: 'Major Hindu festival dedicated to Lord Shiva' },
  { name: 'Holi',              date: new Date(2027, 2, 22),  emoji: '🎨', category: 'seasonal',    description: 'Festival of colours — vibrant & joyful creatives' },
  { name: 'Gudi Padwa',        date: new Date(2027, 2, 29),  emoji: '🪔', category: 'religious',   description: 'Maharashtrian New Year' },
  { name: 'Ugadi',             date: new Date(2027, 2, 29),  emoji: '🌸', category: 'religious',   description: 'Telugu & Kannada New Year' },
  { name: 'Ram Navami',        date: new Date(2027, 3, 6),   emoji: '🏹', category: 'religious',   description: 'Birthday of Lord Rama' },
  { name: 'Good Friday',       date: new Date(2027, 3, 2),   emoji: '✝️', category: 'religious',   description: 'Christian observance before Easter' },
  { name: 'Easter',            date: new Date(2027, 3, 4),   emoji: '🐣', category: 'religious',   description: 'Easter celebration' },
  { name: 'Baisakhi',          date: new Date(2027, 3, 13),  emoji: '🌾', category: 'seasonal',    description: 'Punjabi New Year & harvest festival' },
  { name: 'Ambedkar Jayanti',  date: new Date(2027, 3, 14),  emoji: '📖', category: 'national',    description: 'Dr. B.R. Ambedkar birth anniversary' },
  { name: "Mother's Day",      date: new Date(2027, 4, 9),   emoji: '💐', category: 'commercial',  description: '2nd Sunday of May — perfect for gifting promos' },
  { name: "Father's Day",      date: new Date(2027, 5, 20),  emoji: '👔', category: 'commercial',  description: '3rd Sunday of June — gifts & appreciation' },
  { name: 'Independence Day',  date: new Date(2027, 7, 15),  emoji: '\u{1F1EE}\u{1F1F3}', category: 'national',  description: 'India 81st Independence Day' },
  { name: 'Raksha Bandhan',    date: new Date(2027, 8, 7),   emoji: '🧵', category: 'religious',   description: 'Brother-sister bond — gifting & sweet offers' },
  { name: 'Janmashtami',       date: new Date(2027, 8, 16),  emoji: '🪈', category: 'religious',   description: 'Birthday of Lord Krishna' },
  { name: 'Onam',              date: new Date(2027, 8, 20),  emoji: '🌺', category: 'seasonal',    description: 'Kerala harvest festival' },
  { name: 'Ganesh Chaturthi',  date: new Date(2027, 8, 25),  emoji: '🐘', category: 'religious',   description: 'Lord Ganesha birthday — 10-day festival' },
  { name: 'Navratri',          date: new Date(2027, 9, 10),  emoji: '💃', category: 'religious',   description: '9 nights of Devi worship — Dandiya & Garba' },
  { name: 'Dussehra',          date: new Date(2027, 9, 20),  emoji: '🏹', category: 'religious',   description: 'Victory of good over evil — Ravan Dahan' },
  { name: 'Dhanteras',         date: new Date(2027, 10, 2),  emoji: '🪙', category: 'religious',   description: 'Gold, jewellery & electronic shopping day' },
  { name: 'Diwali',            date: new Date(2027, 10, 4),  emoji: '🪔', category: 'religious',   description: 'Festival of Lights — biggest shopping season' },
  { name: 'Govardhan Puja',    date: new Date(2027, 10, 5),  emoji: '🌿', category: 'religious',   description: 'Day after Diwali' },
  { name: 'Bhai Dooj',         date: new Date(2027, 10, 6),  emoji: '🤝', category: 'religious',   description: 'Sibling celebration — gifting opportunity' },
  { name: 'Guru Nanak Jayanti',date: new Date(2027, 10, 15), emoji: '🙏', category: 'religious',   description: 'Birthday of Guru Nanak Dev Ji' },
  { name: 'Christmas',         date: new Date(2027, 11, 25), emoji: '🎄', category: 'commercial',  description: 'Christmas shopping & gifting season' },
];

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function daysUntil(date: Date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return Math.ceil((d.getTime() - today.getTime()) / 86400000);
}

export default function FestivalsPage() {
  const [requesting, setRequesting] = useState<Festival | null>(null);
  const [brief, setBrief]   = useState('');
  const [submitting, setSubmitting] = useState(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = FESTIVALS
    .filter(f => daysUntil(f.date) >= 0 && daysUntil(f.date) <= 30)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const future = FESTIVALS
    .filter(f => daysUntil(f.date) > 30)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  async function submitRequest(festival: Festival) {
    if (!brief.trim()) { toast.error('Add a brief — what do you want on the creative?'); return; }
    setSubmitting(true);
    try {
      const res = await fetch('/api/creatives', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'FESTIVAL_GREETING',
          platform: ['instagram', 'facebook', 'whatsapp'],
          title: `${festival.emoji} ${festival.name} Creative`,
          brief: `Festival: ${festival.name} (${festival.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })})\n\n${brief.trim()}`,
          deadline: festival.date.toISOString().split('T')[0],
        }),
      });
      if (!res.ok) throw new Error();
      toast.success(`${festival.emoji} ${festival.name} creative requested! Our team will get started.`);
      setRequesting(null);
      setBrief('');
    } catch {
      toast.error('Could not submit request. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Festival Calendar</h1>
          <p className="text-slate-500 text-sm">Plan your creative content around upcoming festivals. Request a creative and our team designs it for you.</p>
        </div>
      </div>

      {/* Category legend */}
      <div className="flex flex-wrap gap-2 text-xs">
        {Object.entries(CAT_BADGE).map(([cat, cls]) => (
          <span key={cat} className={`px-2.5 py-1 rounded-full font-semibold ${cls} capitalize`}>{cat}</span>
        ))}
        <span className="text-slate-400 text-xs self-center ml-1">*Hindu/Muslim festival dates are approximate for 2027</span>
      </div>

      {/* Upcoming 30 days */}
      {upcoming.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <CalendarDays size={16} className="text-primary-600" />
            <h2 className="font-bold text-slate-900 text-sm">Coming Up — Next 30 Days</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {upcoming.map(f => {
              const days = daysUntil(f.date);
              return (
                <div key={f.name + f.date.getTime()}
                  className={`rounded-2xl border p-4 ${CAT_STYLE[f.category]} relative overflow-hidden`}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{f.emoji}</span>
                      <div>
                        <div className="font-bold text-sm text-slate-900">{f.name}</div>
                        <div className="text-xs text-slate-500">
                          {f.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </div>
                      </div>
                    </div>
                    <div className={`text-xs font-black px-2 py-1 rounded-lg flex-shrink-0
                      ${days === 0 ? 'bg-red-100 text-red-700' : days <= 7 ? 'bg-amber-100 text-amber-700' : 'bg-white/70 text-slate-600'}`}>
                      {days === 0 ? 'Today!' : days === 1 ? 'Tomorrow' : `${days}d away`}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mb-3 leading-relaxed">{f.description}</p>
                  <button
                    onClick={() => { setRequesting(f); setBrief(''); }}
                    className="w-full flex items-center justify-center gap-1.5 py-2 bg-white/80 hover:bg-white
                               text-slate-700 text-xs font-bold rounded-xl transition-colors border border-white/60">
                    <Sparkles size={11} />
                    Request Creative
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Rest of year */}
      {future.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <CalendarDays size={16} className="text-slate-400" />
            <h2 className="font-bold text-slate-900 text-sm">Upcoming Festivals</h2>
          </div>
          <div className="card overflow-hidden divide-y divide-slate-100">
            {future.map(f => (
              <div key={f.name + f.date.getTime()} className="flex items-center gap-4 px-4 py-3 hover:bg-slate-50 transition-colors">
                <div className="w-12 h-12 flex-shrink-0 flex flex-col items-center justify-center bg-slate-100 rounded-xl text-xs font-bold text-slate-600">
                  <span className="text-lg leading-none mb-0.5">{f.emoji}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-900 text-sm">{f.name}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium capitalize ${CAT_BADGE[f.category]}`}>
                      {f.category}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {f.date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
                    {' · '}
                    {daysUntil(f.date)} days away
                  </div>
                </div>
                <button
                  onClick={() => { setRequesting(f); setBrief(''); }}
                  className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 text-xs font-semibold
                             bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-lg transition-colors border border-primary-200">
                  <Plus size={11} />
                  Request
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Request creative modal */}
      {requesting && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {requesting.emoji} {requesting.name} Creative
                </h3>
                <p className="text-slate-500 text-xs mt-0.5">
                  {requesting.date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  {' · '}{daysUntil(requesting.date)} days away
                </p>
              </div>
              <button onClick={() => setRequesting(null)} className="text-slate-400 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className={`text-xs rounded-xl px-3 py-2.5 leading-relaxed border ${CAT_STYLE[requesting.category]}`}>
                {requesting.description}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-1.5">
                  Brief for our team *
                </label>
                <textarea
                  value={brief}
                  onChange={e => setBrief(e.target.value)}
                  rows={4}
                  placeholder={`e.g. Create a ${requesting.name} greeting post for our store. Use our brand colours. Add "20% off all products" offer. Keep it festive and celebratory.`}
                  className="input resize-none text-sm"
                />
                <p className="text-xs text-slate-400 mt-1">The more specific you are, the better the creative.</p>
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-slate-100">
              <button onClick={() => setRequesting(null)}
                className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 text-sm">
                Cancel
              </button>
              <button
                onClick={() => submitRequest(requesting)}
                disabled={submitting || !brief.trim()}
                className="flex-1 py-2.5 btn-primary flex items-center justify-center gap-2 text-sm disabled:opacity-50">
                {submitting
                  ? <><Loader2 size={14} className="animate-spin" /> Submitting…</>
                  : <><CheckCircle2 size={14} /> Request Creative</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
