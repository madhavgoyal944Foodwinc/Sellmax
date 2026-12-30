'use client';
import { useState } from 'react';
import { Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ClientNotes({ clientId, initialNotes }: { clientId: string; initialNotes: string | null }) {
  const [notes,  setNotes]  = useState(initialNotes ?? '');
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/clients/notes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, notes }),
      });
      if (!res.ok) throw new Error();
      toast.success('Notes saved');
    } catch {
      toast.error('Failed to save notes');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <textarea
        value={notes}
        onChange={e => setNotes(e.target.value)}
        className="input resize-none w-full text-sm"
        rows={4}
        placeholder="Add internal notes about this client, e.g. account manager name, special requirements, follow-up dates..."
      />
      <button onClick={save} disabled={saving}
        className="btn-primary text-sm gap-2 disabled:opacity-60">
        {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
        Save Notes
      </button>
    </div>
  );
}
