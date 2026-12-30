'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Globe, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

type Props = {
  websiteId: string;
  currentStatus: string;
};

export default function WebsiteActions({ websiteId, currentStatus }: Props) {
  const router = useRouter();
  const [status,  setStatus]  = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  const isPublished = status === 'PUBLISHED';

  async function toggle() {
    setLoading(true);
    const nextStatus = isPublished ? 'DRAFT' : 'PUBLISHED';
    try {
      const res = await fetch('/api/admin/website', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ websiteId, status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed');
      setStatus(nextStatus);
      toast.success(nextStatus === 'PUBLISHED' ? 'Website published!' : 'Website unpublished');
      router.refresh();
    } catch (err: any) {
      toast.error(err.message ?? 'Could not update website');
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`mt-3 w-full flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-xl border transition-colors disabled:opacity-60
        ${isPublished
          ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
          : 'border-green-200 text-green-700 hover:bg-green-50'}`}
    >
      {loading
        ? <Loader2 size={14} className="animate-spin" />
        : <Globe size={14} />}
      {loading
        ? 'Updating…'
        : isPublished ? 'Unpublish Website' : 'Publish Website'}
    </button>
  );
}
