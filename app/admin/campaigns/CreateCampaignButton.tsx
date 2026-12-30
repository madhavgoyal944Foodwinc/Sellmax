'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

type Client = { id: string; businessName: string };

const OBJECTIVES = [
  { val: 'LEADS',       label: 'Lead Generation' },
  { val: 'TRAFFIC',     label: 'Website Traffic' },
  { val: 'AWARENESS',   label: 'Brand Awareness' },
  { val: 'CONVERSIONS', label: 'Conversions' },
  { val: 'MESSAGES',    label: 'Messages' },
  { val: 'ENGAGEMENT',  label: 'Engagement' },
  { val: 'SALES',       label: 'Catalog Sales' },
];

export default function CreateCampaignButton({ clients }: { clients: Client[] }) {
  const router = useRouter();
  const [open,    setOpen]    = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    clientId:    '',
    name:        '',
    objective:   'LEADS',
    dailyBudget: '',
    totalBudget: '',
    startDate:   '',
    endDate:     '',
    targetLocations: '',
    targetAgeMin: '18',
    targetAgeMax: '65',
  });

  function reset() {
    setForm({
      clientId: '', name: '', objective: 'LEADS',
      dailyBudget: '', totalBudget: '', startDate: '', endDate: '',
      targetLocations: '', targetAgeMin: '18', targetAgeMax: '65',
    });
    setOpen(false);
  }

  async function handleCreate() {
    if (!form.clientId) { toast.error('Select a client'); return; }
    if (!form.name.trim()) { toast.error('Enter a campaign name'); return; }
    if (!form.dailyBudget || isNaN(Number(form.dailyBudget))) { toast.error('Enter a valid daily budget'); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId:    form.clientId,
          name:        form.name.trim(),
          objective:   form.objective,
          dailyBudget: Math.round(parseFloat(form.dailyBudget) * 100), // convert to paise
          totalBudget: form.totalBudget ? Math.round(parseFloat(form.totalBudget) * 100) : undefined,
          startDate:   form.startDate  || undefined,
          endDate:     form.endDate    || undefined,
          targeting: {
            locations:  form.targetLocations ? form.targetLocations.split(',').map(s => s.trim()) : [],
            ageMin:     parseInt(form.targetAgeMin),
            ageMax:     parseInt(form.targetAgeMax),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to create campaign');
      toast.success('Campaign created as DRAFT');
      reset();
      router.refresh(); // re-run server component
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary text-sm gap-2">
        <Plus size={15} /> New Campaign
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="font-bold text-slate-900 text-lg">Create Campaign</h2>
              <button onClick={reset} className="text-slate-400 hover:text-slate-700"><X size={20} /></button>
            </div>

            <div className="p-6 space-y-4">
              {/* Client */}
              <div>
                <label className="label">Client *</label>
                <select className="input" value={form.clientId}
                  onChange={e => setForm(f => ({ ...f, clientId: e.target.value }))}>
                  <option value="">Select client...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.businessName}</option>
                  ))}
                </select>
              </div>

              {/* Campaign name */}
              <div>
                <label className="label">Campaign Name *</label>
                <input className="input" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Diwali 2024 Lead Gen" />
              </div>

              {/* Objective */}
              <div>
                <label className="label">Objective</label>
                <div className="grid grid-cols-2 gap-2">
                  {OBJECTIVES.map(o => (
                    <label key={o.val} className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border cursor-pointer text-sm transition-all
                      ${form.objective === o.val ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>
                      <input type="radio" name="objective" value={o.val}
                        checked={form.objective === o.val}
                        onChange={() => setForm(f => ({ ...f, objective: o.val }))}
                        className="accent-primary-600 flex-shrink-0" />
                      <span className="font-medium">{o.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Budget */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Daily Budget (₹) *</label>
                  <input type="number" min="1" className="input" value={form.dailyBudget}
                    onChange={e => setForm(f => ({ ...f, dailyBudget: e.target.value }))}
                    placeholder="500" />
                </div>
                <div>
                  <label className="label">Total Budget (₹)</label>
                  <input type="number" min="1" className="input" value={form.totalBudget}
                    onChange={e => setForm(f => ({ ...f, totalBudget: e.target.value }))}
                    placeholder="Optional" />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Start Date</label>
                  <input type="date" className="input" value={form.startDate}
                    onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
                </div>
                <div>
                  <label className="label">End Date</label>
                  <input type="date" className="input" value={form.endDate}
                    onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
                </div>
              </div>

              {/* Targeting */}
              <div>
                <label className="label">Target Locations</label>
                <input className="input" value={form.targetLocations}
                  onChange={e => setForm(f => ({ ...f, targetLocations: e.target.value }))}
                  placeholder="Nashik, Pune, Mumbai (comma-separated)" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Age Min</label>
                  <input type="number" min="13" max="65" className="input" value={form.targetAgeMin}
                    onChange={e => setForm(f => ({ ...f, targetAgeMin: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Age Max</label>
                  <input type="number" min="13" max="65" className="input" value={form.targetAgeMax}
                    onChange={e => setForm(f => ({ ...f, targetAgeMax: e.target.value }))} />
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-slate-100">
              <button onClick={reset} className="flex-1 btn-ghost text-sm">Cancel</button>
              <button onClick={handleCreate} disabled={loading}
                className="flex-1 btn-primary text-sm gap-2 disabled:opacity-60">
                {loading ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                {loading ? 'Creating...' : 'Create Campaign'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
