'use client';
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, Loader2, X, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

type Event = {
  date: string; // 'YYYY-MM-DD'
  type: 'festival' | 'creative' | 'campaign_start' | 'campaign_end' | 'campaign_active';
  label: string;
  emoji?: string;
  id?: string;
  brief?: string;
};

type FestivalEntry = { name: string; date: Date; emoji: string; description: string };

// Key Indian festivals — same as festivals page but extracted compactly
const FESTIVALS: FestivalEntry[] = [
  { name: 'Christmas',         date: new Date(2026, 11, 25), emoji: '🎄', description: 'Christmas shopping & gifting season' },
  { name: "New Year's Eve",    date: new Date(2026, 11, 31), emoji: '🎉', description: 'New Year celebrations and offers' },
  { name: "New Year's Day",    date: new Date(2027, 0,  1),  emoji: '🥂', description: 'New Year greetings and new beginnings' },
  { name: 'Lohri',             date: new Date(2027, 0, 13),  emoji: '🔥', description: 'Harvest festival, North India' },
  { name: 'Makar Sankranti',   date: new Date(2027, 0, 14),  emoji: '🪁', description: 'Sun festival' },
  { name: 'Pongal',            date: new Date(2027, 0, 14),  emoji: '🍚', description: 'South India harvest festival' },
  { name: 'Republic Day',      date: new Date(2027, 0, 26),  emoji: '🇮🇳', description: 'India Republic Day' },
  { name: "Valentine's Day",   date: new Date(2027, 1, 14),  emoji: '❤️', description: 'Gifts & couple offers' },
  { name: 'Mahashivratri',     date: new Date(2027, 1, 26),  emoji: '🕉️', description: 'Hindu festival' },
  { name: 'Holi',              date: new Date(2027, 2, 22),  emoji: '🎨', description: 'Festival of colours' },
  { name: 'Gudi Padwa',        date: new Date(2027, 2, 29),  emoji: '🪔', description: 'Maharashtrian New Year' },
  { name: 'Ram Navami',        date: new Date(2027, 3, 6),   emoji: '🏹', description: 'Birthday of Lord Rama' },
  { name: 'Baisakhi',          date: new Date(2027, 3, 13),  emoji: '🌾', description: 'Punjabi New Year' },
  { name: "Mother's Day",      date: new Date(2027, 4, 9),   emoji: '💐', description: 'Gift giving day' },
  { name: "Father's Day",      date: new Date(2027, 5, 20),  emoji: '👔', description: 'Gift giving day' },
  { name: 'Independence Day',  date: new Date(2027, 7, 15),  emoji: '🇮🇳', description: 'India Independence Day' },
  { name: 'Raksha Bandhan',    date: new Date(2027, 8, 7),   emoji: '🧵', description: 'Sibling gifting' },
  { name: 'Janmashtami',       date: new Date(2027, 8, 16),  emoji: '🪈', description: 'Birthday of Lord Krishna' },
  { name: 'Ganesh Chaturthi',  date: new Date(2027, 8, 25),  emoji: '🐘', description: '10-day festival' },
  { name: 'Navratri',          date: new Date(2027, 9, 10),  emoji: '💃', description: '9 nights of Devi worship' },
  { name: 'Dussehra',          date: new Date(2027, 9, 20),  emoji: '🏹', description: 'Victory of good over evil' },
  { name: 'Dhanteras',         date: new Date(2027, 10, 2),  emoji: '🪙', description: 'Gold & jewellery shopping' },
  { name: 'Diwali',            date: new Date(2027, 10, 4),  emoji: '🪔', description: 'Festival of Lights' },
  { name: 'Bhai Dooj',         date: new Date(2027, 10, 6),  emoji: '🤝', description: 'Sibling celebration' },
  { name: 'Guru Nanak Jayanti',date: new Date(2027, 10, 15), emoji: '🙏', description: 'Religious festival' },
  { name: 'Christmas',         date: new Date(2027, 11, 25), emoji: '🎄', description: 'Christmas shopping' },
];

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function toKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function firstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay(); // 0=Sun
}

export default function MarketingCalendarPage() {
  const today  = new Date();
  const [year,  setYear]  = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [events, setEvents] = useState<Map<string, Event[]>>(new Map());
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);

  // Creative request modal
  const [requesting, setRequesting]   = useState<FestivalEntry | null>(null);
  const [brief, setBrief]             = useState('');
  const [submitting, setSubmitting]   = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [cRes, campRes] = await Promise.all([
          fetch('/api/creatives'),
          fetch('/api/campaigns'),
        ]);
        const cData    = await cRes.json();
        const campData = await campRes.json();

        const map = new Map<string, Event[]>();

        const push = (key: string, ev: Event) => {
          if (!map.has(key)) map.set(key, []);
          map.get(key)!.push(ev);
        };

        // Festivals
        for (const f of FESTIVALS) {
          push(toKey(f.date), {
            date: toKey(f.date), type: 'festival',
            label: f.name, emoji: f.emoji, brief: f.description,
          });
        }

        // Creatives with scheduledFor
        for (const c of (cData.creatives ?? [])) {
          if (c.scheduledFor) {
            push(c.scheduledFor.slice(0, 10), {
              date: c.scheduledFor.slice(0, 10), type: 'creative',
              label: c.title, emoji: '🎨', id: c.id,
            });
          }
        }

        // Campaigns
        for (const camp of (campData.campaigns ?? [])) {
          if (camp.startDate) {
            push(camp.startDate.slice(0, 10), {
              date: camp.startDate.slice(0, 10), type: 'campaign_start',
              label: `${camp.name} starts`, emoji: '🚀', id: camp.id,
            });
          }
          if (camp.endDate) {
            push(camp.endDate.slice(0, 10), {
              date: camp.endDate.slice(0, 10), type: 'campaign_end',
              label: `${camp.name} ends`, emoji: '🏁', id: camp.id,
            });
          }
        }

        setEvents(map);
      } catch {
        // silent — festivals still show
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
    setSelected(null);
  }
  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
    setSelected(null);
  }

  async function submitRequest(festival: FestivalEntry) {
    if (!brief.trim()) { toast.error('Add a brief for the creative.'); return; }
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
      toast.success(`${festival.emoji} ${festival.name} creative requested!`);
      setRequesting(null);
      setBrief('');
    } catch {
      toast.error('Could not submit. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const days     = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);
  const todayKey = toKey(today);

  // Build grid cells
  const cells: (number | null)[] = [
    ...Array.from({ length: startDay }, () => null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];
  // Pad to full rows
  while (cells.length % 7 !== 0) cells.push(null);

  const selectedEvents = selected ? (events.get(selected) ?? []) : [];
  const selectedFestival = selected
    ? FESTIVALS.find(f => toKey(f.date) === selected)
    : null;

  const EVENT_STYLE: Record<string, string> = {
    festival:       'bg-orange-100 text-orange-800',
    creative:       'bg-amber-100 text-amber-700',
    campaign_start: 'bg-green-100 text-green-700',
    campaign_end:   'bg-slate-100 text-slate-600',
  };

  // Upcoming festivals in the visible month
  const upcomingThisMonth = FESTIVALS.filter(f =>
    f.date.getFullYear() === year && f.date.getMonth() === month
  ).sort((a, b) => a.date.getDate() - b.date.getDate());

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Marketing Calendar</h1>
          <p className="text-slate-500 text-sm">Plan your content around festivals, creatives and campaign dates.</p>
        </div>
      </div>

      {/* Month navigation + festival strip */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={prevMonth} className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
            <ChevronLeft size={16} />
          </button>
          <h2 className="text-xl font-bold text-slate-900 font-display min-w-[160px] text-center">
            {MONTHS[month]} {year}
          </h2>
          <button onClick={nextMonth} className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
            <ChevronRight size={16} />
          </button>
          <button onClick={() => { setYear(today.getFullYear()); setMonth(today.getMonth()); }}
            className="text-xs px-3 py-1.5 rounded-lg bg-primary-50 text-primary-700 font-semibold hover:bg-primary-100 transition-colors">
            Today
          </button>
        </div>

        <div className="flex gap-2 text-xs flex-wrap">
          {[
            { color: 'bg-orange-200', label: 'Festival' },
            { color: 'bg-amber-200',  label: 'Creative' },
            { color: 'bg-green-200',  label: 'Campaign' },
          ].map(l => (
            <span key={l.label} className="flex items-center gap-1.5 text-slate-600">
              <span className={`w-3 h-3 rounded-sm ${l.color}`} />
              {l.label}
            </span>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Calendar grid */}
        <div className="lg:col-span-3">
          <div className="card overflow-hidden">
            {/* Day headers */}
            <div className="grid grid-cols-7 border-b border-slate-100">
              {DAYS.map(d => (
                <div key={d} className="text-center text-xs font-bold text-slate-500 py-3 uppercase tracking-wide">
                  {d}
                </div>
              ))}
            </div>

            {/* Grid */}
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 size={24} className="animate-spin text-primary-600" />
              </div>
            ) : (
              <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
                {cells.map((day, idx) => {
                  if (day === null) {
                    return <div key={`empty-${idx}`} className="min-h-[90px] bg-slate-50/60" />;
                  }
                  const dateKey = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
                  const dayEvents = events.get(dateKey) ?? [];
                  const isToday = dateKey === todayKey;
                  const isSelected = dateKey === selected;
                  const festivals = dayEvents.filter(e => e.type === 'festival');
                  const creatives = dayEvents.filter(e => e.type === 'creative');
                  const campaigns = dayEvents.filter(e => e.type.startsWith('campaign'));

                  return (
                    <div
                      key={dateKey}
                      onClick={() => setSelected(isSelected ? null : dateKey)}
                      className={`min-h-[90px] p-2 cursor-pointer transition-colors
                        ${isSelected ? 'bg-primary-50 ring-inset ring-1 ring-primary-300' : 'hover:bg-slate-50'}
                        ${isToday ? 'bg-blue-50/50' : ''}`}
                    >
                      <div className={`text-sm font-bold mb-1.5 w-7 h-7 flex items-center justify-center rounded-full
                        ${isToday ? 'bg-primary-600 text-white' : 'text-slate-700'}`}>
                        {day}
                      </div>

                      <div className="space-y-0.5">
                        {festivals.slice(0, 2).map((e, i) => (
                          <div key={i} className="text-xs bg-orange-100 text-orange-800 rounded px-1 py-0.5 truncate font-medium">
                            {e.emoji} {e.label}
                          </div>
                        ))}
                        {creatives.length > 0 && (
                          <div className="text-xs bg-amber-100 text-amber-700 rounded px-1 py-0.5 truncate font-medium">
                            🎨 {creatives.length} creative{creatives.length > 1 ? 's' : ''}
                          </div>
                        )}
                        {campaigns.length > 0 && (
                          <div className="text-xs bg-green-100 text-green-700 rounded px-1 py-0.5 truncate font-medium">
                            📢 {campaigns.length} campaign{campaigns.length > 1 ? 's' : ''}
                          </div>
                        )}
                        {festivals.length > 2 && (
                          <div className="text-xs text-slate-400 pl-1">+{festivals.length - 2} more</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Selected day details */}
          {selected && (
            <div className="card p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-900 text-sm">
                  {new Date(selected + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                </h3>
                <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-600">
                  <X size={14} />
                </button>
              </div>

              {selectedEvents.length === 0 ? (
                <div className="text-slate-400 text-xs text-center py-4">Nothing scheduled</div>
              ) : (
                <div className="space-y-2">
                  {selectedEvents.map((e, i) => (
                    <div key={i} className={`flex items-start gap-2 p-2 rounded-lg text-xs ${EVENT_STYLE[e.type] ?? 'bg-slate-100 text-slate-700'}`}>
                      <span className="text-base flex-shrink-0">{e.emoji}</span>
                      <div>
                        <div className="font-semibold">{e.label}</div>
                        {e.brief && <div className="opacity-70 mt-0.5 leading-relaxed">{e.brief}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedFestival && (
                <button
                  onClick={() => { setRequesting(selectedFestival); setBrief(''); }}
                  className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 bg-primary-600 text-white text-xs font-bold rounded-xl hover:bg-primary-700 transition-colors">
                  <Plus size={11} /> Request Creative
                </button>
              )}
            </div>
          )}

          {/* Festivals this month */}
          {upcomingThisMonth.length > 0 && (
            <div className="card p-4">
              <h3 className="font-bold text-slate-900 text-sm mb-3">
                Festivals in {MONTHS[month]}
              </h3>
              <div className="space-y-2">
                {upcomingThisMonth.map((f, i) => {
                  const isPast = f.date < today && !(f.date.toDateString() === today.toDateString());
                  return (
                    <div
                      key={i}
                      onClick={() => setSelected(toKey(f.date))}
                      className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors hover:bg-slate-50
                        ${isPast ? 'opacity-50' : ''}`}
                    >
                      <span className="text-xl">{f.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-slate-900 text-xs">{f.name}</div>
                        <div className="text-slate-400 text-xs">
                          {f.date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })}
                        </div>
                      </div>
                      <button
                        onClick={e => { e.stopPropagation(); setRequesting(f); setBrief(''); }}
                        className="flex-shrink-0 w-7 h-7 flex items-center justify-center bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100 transition-colors"
                        title="Request creative">
                        <Plus size={12} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {upcomingThisMonth.length === 0 && (
            <div className="card p-4 text-center">
              <div className="text-2xl mb-2">🗓️</div>
              <div className="text-slate-500 text-xs">No major festivals in {MONTHS[month]}</div>
            </div>
          )}

          {/* Quick tip */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-xs text-blue-800">
            <strong>Pro tip:</strong> Creatives for Diwali, Holi and Eid typically need 7-10 days of lead time. Use the + button to request them in advance.
          </div>
        </div>
      </div>

      {/* Request Creative Modal */}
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
                </p>
              </div>
              <button onClick={() => setRequesting(null)} className="text-slate-400 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-orange-50 border border-orange-100 rounded-xl px-3 py-2.5 text-xs text-orange-800">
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
                  placeholder={`e.g. Create a ${requesting.name} greeting. Use our brand colours. Add "20% off all products". Keep it festive.`}
                  className="input resize-none text-sm"
                />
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
