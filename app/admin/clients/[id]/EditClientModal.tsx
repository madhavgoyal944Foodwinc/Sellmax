'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';

type Client = {
  id:             string;
  businessName:   string;
  phone:          string | null;
  city:           string | null;
  state:          string | null;
  description:    string | null;
  usp:            string | null;
  targetAudience: string | null;
};

type Props = { client: Client; onClose: () => void };

export default function EditClientModal({ client, onClose }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({
    businessName:   client.businessName,
    phone:          client.phone          ?? '',
    city:           client.city           ?? '',
    state:          client.state          ?? '',
    description:    client.description    ?? '',
    usp:            client.usp            ?? '',
    targetAudience: client.targetAudience ?? '',
  });
  const [saving, setSaving] = useState(false);

  const field = (key: keyof typeof form) => ({
    value:    form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm(f => ({ ...f, [key]: e.target.value })),
  });

  async function save() {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/clients', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ clientId: client.id, ...form }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to save');
      toast.success('Client updated');
      router.refresh();
      onClose();
    } catch (err: any) {
      toast.error(err.message ?? 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">Edit Client</h2>
          <button onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          <div>
            <label className="label">Business Name *</label>
            <input {...field('businessName')} className="input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Phone</label>
              <input {...field('phone')} className="input" placeholder="+91 …" />
            </div>
            <div>
              <label className="label">City</label>
              <input {...field('city')} className="input" />
            </div>
          </div>
          <div>
            <label className="label">State</label>
            <input {...field('state')} className="input" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea {...field('description')} className="input resize-none" rows={3} />
          </div>
          <div>
            <label className="label">USP</label>
            <input {...field('usp')} className="input" placeholder="Unique selling proposition" />
          </div>
          <div>
            <label className="label">Target Audience</label>
            <input {...field('targetAudience')} className="input" placeholder="Who are your customers?" />
          </div>
        </div>

        <div className="flex gap-3 p-6 border-t border-slate-100">
          <button onClick={onClose}
            className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors">
            Cancel
          </button>
          <button onClick={save} disabled={saving || !form.businessName.trim()}
            className="flex-1 btn-primary justify-center disabled:opacity-60">
            {saving && <Loader2 size={14} className="animate-spin" />}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
