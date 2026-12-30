'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUSES = [
  { value: 'DRAFT',            label: 'Draft',            color: 'bg-slate-100 text-slate-600' },
  { value: 'PENDING_APPROVAL', label: 'Pending Approval', color: 'bg-blue-100 text-blue-800' },
  { value: 'ACTIVE',           label: 'Active',           color: 'bg-green-100 text-green-800' },
  { value: 'PAUSED',           label: 'Paused',           color: 'bg-amber-100 text-amber-800' },
  { value: 'COMPLETED',        label: 'Completed',        color: 'bg-slate-100 text-slate-700' },
  { value: 'REJECTED',         label: 'Rejected',         color: 'bg-red-100 text-red-800' },
];

type Props = { campaignId: string; currentStatus: string };

export default function CampaignStatusSelect({ campaignId, currentStatus }: Props) {
  const router = useRouter();
  const [status, setStatus]   = useState(currentStatus);
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);

  const current = STATUSES.find(s => s.value === status) ?? STATUSES[0];

  async function handleSelect(next: string) {
    if (next === status) { setOpen(false); return; }
    setLoading(true);
    setOpen(false);
    try {
      const res = await fetch(`/api/campaigns/${campaignId}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ status: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Update failed');
      setStatus(next);
      toast.success('Status updated');
      router.refresh();
    } catch (err: any) {
      toast.error(err.message ?? 'Could not update status');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        disabled={loading}
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-opacity disabled:opacity-60 ${current.color}`}
      >
        {loading ? <Loader2 size={10} className="animate-spin" /> : null}
        {current.label}
        <ChevronDown size={11} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1 z-20 bg-white border border-slate-200 rounded-xl shadow-lg py-1 min-w-[160px]">
            {STATUSES.map(s => (
              <button
                key={s.value}
                onClick={() => handleSelect(s.value)}
                className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 flex items-center gap-2"
              >
                <span className={`inline-block w-2 h-2 rounded-full ${s.color.split(' ')[0]}`} />
                {s.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
