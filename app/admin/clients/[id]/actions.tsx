'use client';
import { useState } from 'react';
import { ChevronDown, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

type Props = {
  clientId: string;
  currentPlan: string;
  currentStatus: string;
};

export default function AdminClientActions({ clientId, currentPlan, currentStatus }: Props) {
  const [plan,   setPlan]   = useState(currentPlan);
  const [status, setStatus] = useState(currentStatus);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const res = await fetch('/api/admin/clients', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientId, plan, status }),
    });
    setSaving(false);
    if (res.ok) toast.success('Updated');
    else        toast.error('Failed to update');
  }

  return (
    <div className="flex items-center gap-2">
      <select value={plan} onChange={e => setPlan(e.target.value)} className="input text-sm py-1.5 w-36">
        <option value="STARTER">Starter</option>
        <option value="GROWTH">Growth</option>
        <option value="PROFESSIONAL">Professional</option>
      </select>
      <select value={status} onChange={e => setStatus(e.target.value)} className="input text-sm py-1.5 w-32">
        <option value="TRIAL">Trial</option>
        <option value="ACTIVE">Active</option>
        <option value="PAST_DUE">Past Due</option>
        <option value="CANCELLED">Cancelled</option>
      </select>
      <button onClick={save} disabled={saving} className="btn-primary text-sm py-1.5 px-4 disabled:opacity-60 gap-1.5">
        {saving ? <Loader2 size={14} className="animate-spin" /> : null}
        Save
      </button>
    </div>
  );
}
