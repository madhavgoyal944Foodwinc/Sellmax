'use client';
import { useEffect, useState, useCallback } from 'react';
import { Image as ImageIcon, CheckCircle2, XCircle, Loader2, Upload, Plus, X, Layers } from 'lucide-react';
import toast from 'react-hot-toast';

type Creative = {
  id: string;
  title: string;
  type: string;
  status: string;
  fileUrl: string | null;
  thumbnailUrl: string | null;
  rejectedReason: string | null;
  aiPrompt: string | null;
  month: number; year: number;
  isAiGenerated: boolean;
  client: { businessName: string; businessSlug: string };
  createdAt: string;
};

type Client = { id: string; businessName: string };

type BulkItem = {
  file: File;
  previewUrl: string;
  title: string;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
};

const STATUS_COLOR: Record<string, string> = {
  GENERATING:       'bg-purple-100 text-purple-800',
  PENDING_APPROVAL: 'bg-amber-100 text-amber-800',
  APPROVED:         'bg-green-100 text-green-800',
  PUBLISHED:        'bg-blue-100 text-blue-800',
  REJECTED:         'bg-red-100 text-red-800',
  DRAFT:            'bg-slate-100 text-slate-600',
};

const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const CREATIVE_TYPES = [
  'POST', 'STORY', 'REEL_COVER', 'BANNER', 'VIDEO',
  'FESTIVAL_GREETING', 'PRODUCT_SHOWCASE', 'TESTIMONIAL', 'OFFER',
];

export default function AdminCreativesPage() {
  const [creatives,    setCreatives]    = useState<Creative[]>([]);
  const [clients,      setClients]      = useState<Client[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [statusFilter, setStatusFilter] = useState('PENDING_APPROVAL');
  const [rejectId,     setRejectId]     = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [acting,       setActing]       = useState<string | null>(null);
  const [fulfilId,     setFulfilId]     = useState<string | null>(null);

  // Single upload modal
  const [showUpload, setShowUpload] = useState(false);
  const [uploading,  setUploading]  = useState(false);
  const [uploadForm, setUploadForm] = useState({
    clientId: '', title: '', type: 'POST',
    platform: ['instagram', 'facebook'],
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl,   setPreviewUrl]   = useState<string | null>(null);

  // Bulk upload modal
  const [showBulk,     setShowBulk]     = useState(false);
  const [bulkClientId, setBulkClientId] = useState('');
  const [bulkType,     setBulkType]     = useState('POST');
  const [bulkItems,    setBulkItems]    = useState<BulkItem[]>([]);
  const [bulkRunning,  setBulkRunning]  = useState(false);
  const [bulkDone,     setBulkDone]     = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    const qs = statusFilter ? `?status=${statusFilter}` : '';
    fetch(`/api/admin/creatives${qs}`)
      .then(r => r.json())
      .then(d => { setCreatives(d.creatives ?? []); setLoading(false); })
      .catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, [statusFilter]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    fetch('/api/admin/clients?take=200')
      .then(r => r.json())
      .then(d => setClients(d.clients ?? []))
      .catch(() => {});
  }, []);

  // ── Single file handlers ──────────────────────────────────────────
  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    if (!uploadForm.title) {
      setUploadForm(f => ({ ...f, title: file.name.replace(/\.[^.]+$/, '') }));
    }
  }

  function onFulfilFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleUpload() {
    if (!uploadForm.clientId) { toast.error('Select a client'); return; }
    if (!uploadForm.title.trim()) { toast.error('Enter a title'); return; }
    if (!selectedFile) { toast.error('Select a file'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      const uploadRes  = await fetch('/api/upload', { method: 'POST', body: fd });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadData.error ?? 'Upload failed');

      const res = await fetch('/api/admin/creatives', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId:     uploadForm.clientId,
          title:        uploadForm.title.trim(),
          type:         uploadForm.type,
          platform:     uploadForm.platform,
          fileUrl:      uploadData.url,
          thumbnailUrl: uploadData.thumbnailUrl ?? uploadData.url,
          cloudinaryId: uploadData.publicId,
          isAiGenerated: false,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to create creative');

      toast.success('Creative uploaded and queued for approval');
      setShowUpload(false);
      setSelectedFile(null);
      setPreviewUrl(null);
      setUploadForm({ clientId: '', title: '', type: 'POST', platform: ['instagram', 'facebook'] });
      if (statusFilter === 'PENDING_APPROVAL' || statusFilter === '') load();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleFulfilUpload(creativeId: string) {
    if (!selectedFile) { toast.error('Select a file to upload'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      const uploadRes  = await fetch('/api/upload', { method: 'POST', body: fd });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadData.error ?? 'Upload failed');

      const res = await fetch('/api/admin/creatives', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id:           creativeId,
          fileUrl:      uploadData.url,
          thumbnailUrl: uploadData.thumbnailUrl ?? uploadData.url,
          cloudinaryId: uploadData.publicId,
          status:       'PENDING_APPROVAL',
        }),
      });
      if (!res.ok) throw new Error('Failed to update creative');

      toast.success('File uploaded — creative sent for client approval!');
      setFulfilId(null);
      setSelectedFile(null);
      setPreviewUrl(null);
      load();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  }

  // ── Bulk upload handlers ──────────────────────────────────────────
  function onBulkFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const items: BulkItem[] = files.map(f => ({
      file:       f,
      previewUrl: URL.createObjectURL(f),
      title:      f.name.replace(/\.[^.]+$/, ''),
      status:     'pending',
    }));
    setBulkItems(prev => [...prev, ...items]);
  }

  function removeBulkItem(idx: number) {
    setBulkItems(prev => prev.filter((_, i) => i !== idx));
  }

  function updateBulkTitle(idx: number, title: string) {
    setBulkItems(prev => prev.map((item, i) => i === idx ? { ...item, title } : item));
  }

  async function runBulkUpload() {
    if (!bulkClientId) { toast.error('Select a client'); return; }
    if (!bulkItems.length) { toast.error('Add at least one file'); return; }
    setBulkRunning(true);

    for (let i = 0; i < bulkItems.length; i++) {
      const item = bulkItems[i];
      if (item.status === 'done') continue;

      setBulkItems(prev => prev.map((it, idx) => idx === i ? { ...it, status: 'uploading' } : it));
      try {
        const fd = new FormData();
        fd.append('file', item.file);
        const uploadRes  = await fetch('/api/upload', { method: 'POST', body: fd });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadData.error ?? 'Cloudinary upload failed');

        const res = await fetch('/api/admin/creatives', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientId:      bulkClientId,
            title:         item.title.trim() || item.file.name,
            type:          bulkType,
            platform:      ['instagram', 'facebook'],
            fileUrl:       uploadData.url,
            thumbnailUrl:  uploadData.thumbnailUrl ?? uploadData.url,
            cloudinaryId:  uploadData.publicId,
            isAiGenerated: false,
          }),
        });
        if (!res.ok) throw new Error('Failed to create creative record');

        setBulkItems(prev => prev.map((it, idx) => idx === i ? { ...it, status: 'done' } : it));
      } catch (err: any) {
        setBulkItems(prev => prev.map((it, idx) => idx === i ? { ...it, status: 'error', error: err.message } : it));
      }
    }

    setBulkRunning(false);
    setBulkDone(true);
    const done = bulkItems.filter(it => it.status !== 'error').length;
    toast.success(`${done} creative${done !== 1 ? 's' : ''} uploaded!`);
    load();
  }

  function closeBulk() {
    setShowBulk(false);
    setBulkItems([]);
    setBulkClientId('');
    setBulkType('POST');
    setBulkDone(false);
  }

  // ── Approve / Reject ──────────────────────────────────────────────
  async function approve(id: string) {
    setActing(id);
    const res = await fetch(`/api/creatives/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'approve' }),
    });
    if (res.ok) { toast.success('Approved'); setCreatives(cs => cs.filter(c => c.id !== id)); }
    else          toast.error('Failed');
    setActing(null);
  }

  async function reject() {
    if (!rejectId) return;
    setActing(rejectId);
    const res = await fetch(`/api/creatives/${rejectId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reject', rejectedReason: rejectReason }),
    });
    if (res.ok) { toast.success('Rejected'); setCreatives(cs => cs.filter(c => c.id !== rejectId)); }
    else          toast.error('Failed');
    setActing(null);
    setRejectId(null);
    setRejectReason('');
  }

  function togglePlatform(p: string) {
    setUploadForm(f => ({
      ...f,
      platform: f.platform.includes(p) ? f.platform.filter(x => x !== p) : [...f.platform, p],
    }));
  }

  const bulkDoneCount    = bulkItems.filter(i => i.status === 'done').length;
  const bulkErrorCount   = bulkItems.filter(i => i.status === 'error').length;
  const bulkPendingCount = bulkItems.filter(i => i.status === 'pending' || i.status === 'uploading').length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">Creatives</h1>
          <p className="text-slate-500 text-sm">Review and manage all client creatives.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowBulk(true)}
            className="btn-ghost text-sm gap-2">
            <Layers size={15} /> Bulk Upload
          </button>
          <button onClick={() => setShowUpload(true)}
            className="btn-primary text-sm gap-2">
            <Plus size={15} /> Upload Creative
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {[
          { val: 'GENERATING',       label: '📋 Requests' },
          { val: 'PENDING_APPROVAL', label: 'Pending' },
          { val: 'APPROVED',         label: 'Approved' },
          { val: 'PUBLISHED',        label: 'Published' },
          { val: 'REJECTED',         label: 'Rejected' },
          { val: '',                 label: 'All' },
        ].map(tab => (
          <button key={tab.val} onClick={() => setStatusFilter(tab.val)}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all
              ${statusFilter === tab.val ? 'bg-primary-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-primary-300'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 size={28} className="animate-spin text-primary-600" /></div>
      ) : creatives.length === 0 ? (
        <div className="card p-12 text-center">
          <ImageIcon size={32} className="mx-auto text-slate-300 mb-3" />
          <div className="font-semibold text-slate-600">No creatives in this filter</div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {creatives.map(c => (
            <div key={c.id} className="card overflow-hidden group">
              <div className="relative bg-slate-100 aspect-square overflow-hidden">
                {c.thumbnailUrl || c.fileUrl ? (
                  <img src={c.thumbnailUrl ?? c.fileUrl ?? ''} alt={c.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <ImageIcon size={32} className="text-slate-300" />
                  </div>
                )}
                <div className="absolute top-2 left-2">
                  <span className={`badge text-xs ${STATUS_COLOR[c.status] ?? 'bg-slate-100 text-slate-700'}`}>{c.status.replace('_', ' ')}</span>
                </div>
                {c.isAiGenerated && (
                  <div className="absolute top-2 right-2 bg-primary-600 text-white text-xs px-1.5 py-0.5 rounded-md font-semibold">AI</div>
                )}
              </div>
              <div className="p-3">
                <div className="font-semibold text-slate-900 text-sm truncate">{c.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{c.client.businessName} · {c.type}</div>
                <div className="text-xs text-slate-400">{MONTHS[c.month]} {c.year}</div>

                {c.status === 'GENERATING' && (
                  <div className="mt-2 space-y-2">
                    {c.aiPrompt && (
                      <div className="text-xs text-purple-800 bg-purple-50 rounded-lg px-2.5 py-2 leading-relaxed border border-purple-100">
                        <span className="font-bold block mb-0.5">Client Brief:</span>
                        {c.aiPrompt.length > 140 ? c.aiPrompt.slice(0, 140) + '…' : c.aiPrompt}
                      </div>
                    )}
                    <button onClick={() => { setFulfilId(c.id); setSelectedFile(null); setPreviewUrl(null); }}
                      className="w-full btn-ghost text-xs py-1.5 text-purple-700 border-purple-200 hover:bg-purple-50 gap-1 flex items-center justify-center">
                      <Upload size={12} /> Fulfil Request
                    </button>
                  </div>
                )}

                {c.status === 'PENDING_APPROVAL' && (
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => approve(c.id)} disabled={acting === c.id}
                      className="flex-1 btn-ghost text-xs py-1.5 text-green-700 border-green-200 hover:bg-green-50 gap-1">
                      {acting === c.id ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
                      Approve
                    </button>
                    <button onClick={() => { setRejectId(c.id); setRejectReason(''); }}
                      className="flex-1 btn-ghost text-xs py-1.5 text-red-600 border-red-200 hover:bg-red-50 gap-1">
                      <XCircle size={12} /> Reject
                    </button>
                  </div>
                )}

                {c.status === 'APPROVED' && (
                  <button onClick={async () => {
                    const res = await fetch(`/api/creatives/${c.id}`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ action: 'publish' }),
                    });
                    if (res.ok) { toast.success('Marked as published'); load(); }
                  }} className="mt-2 w-full btn-ghost text-xs py-1.5 text-blue-700 border-blue-200 hover:bg-blue-50">
                    Mark Published
                  </button>
                )}

                {c.rejectedReason && (
                  <div className="mt-2 text-xs text-red-600 bg-red-50 rounded-lg px-2 py-1.5">{c.rejectedReason}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Reject modal ── */}
      {rejectId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <h2 className="font-bold text-slate-900 mb-3">Reject Creative</h2>
            <p className="text-slate-500 text-sm mb-4">Provide feedback so the client knows what to change.</p>
            <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)}
              className="input resize-none w-full" rows={3} placeholder="e.g. Logo looks blurry, please provide HD version" />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setRejectId(null)} className="flex-1 btn-ghost text-sm">Cancel</button>
              <button onClick={reject} disabled={!rejectReason.trim() || acting === rejectId}
                className="flex-1 bg-red-600 text-white font-bold py-2 rounded-xl text-sm hover:bg-red-700 disabled:opacity-60">
                {acting === rejectId ? <Loader2 size={14} className="animate-spin mx-auto" /> : 'Send Feedback'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Fulfil Request modal ── */}
      {fulfilId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h2 className="font-bold text-slate-900 text-lg">Fulfil Creative Request</h2>
                {creatives.find(c => c.id === fulfilId) && (
                  <p className="text-slate-500 text-sm mt-0.5">
                    {creatives.find(c => c.id === fulfilId)!.client.businessName}
                    {' · '}
                    {creatives.find(c => c.id === fulfilId)!.title}
                  </p>
                )}
              </div>
              <button onClick={() => { setFulfilId(null); setSelectedFile(null); setPreviewUrl(null); }}
                className="text-slate-400 hover:text-slate-700">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {creatives.find(c => c.id === fulfilId)?.aiPrompt && (
                <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                  <div className="text-xs font-bold text-purple-800 mb-1 uppercase tracking-wide">Client Brief</div>
                  <p className="text-sm text-purple-900 whitespace-pre-wrap leading-relaxed">
                    {creatives.find(c => c.id === fulfilId)!.aiPrompt}
                  </p>
                </div>
              )}

              <div>
                <label className="label">Upload File *</label>
                <div className={`relative border-2 border-dashed rounded-xl transition-all overflow-hidden
                  ${selectedFile ? 'border-primary-400 bg-primary-50' : 'border-slate-200 hover:border-primary-300 hover:bg-slate-50'}`}>
                  {previewUrl && selectedFile?.type.startsWith('image') ? (
                    <>
                      <img src={previewUrl} alt="preview" className="w-full h-48 object-cover" />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <span className="text-white text-sm font-semibold bg-black/40 px-3 py-1 rounded-lg">Change file</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 px-4 text-center pointer-events-none">
                      <Upload size={28} className={selectedFile ? 'text-primary-500' : 'text-slate-300'} />
                      <p className="mt-2 text-sm font-semibold text-slate-600">
                        {selectedFile ? selectedFile.name : 'Click or drag to upload'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">Images & videos up to 10MB</p>
                    </div>
                  )}
                  <input type="file" accept="image/*,video/*" onChange={onFulfilFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-slate-100">
              <button onClick={() => { setFulfilId(null); setSelectedFile(null); setPreviewUrl(null); }}
                className="flex-1 btn-ghost text-sm">Cancel</button>
              <button onClick={() => handleFulfilUpload(fulfilId)}
                disabled={uploading || !selectedFile}
                className="flex-1 btn-primary text-sm gap-2 disabled:opacity-60">
                {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                {uploading ? 'Uploading...' : 'Upload & Send for Approval'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Single Upload modal ── */}
      {showUpload && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="font-bold text-slate-900 text-lg">Upload Creative</h2>
              <button onClick={() => { setShowUpload(false); setSelectedFile(null); setPreviewUrl(null); }}
                className="text-slate-400 hover:text-slate-700">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="label">Client *</label>
                <select className="input" value={uploadForm.clientId}
                  onChange={e => setUploadForm(f => ({ ...f, clientId: e.target.value }))}>
                  <option value="">Select client...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.businessName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Creative Title *</label>
                <input className="input" value={uploadForm.title}
                  onChange={e => setUploadForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Diwali Sale Offer Post" />
              </div>
              <div>
                <label className="label">Creative Type</label>
                <select className="input" value={uploadForm.type}
                  onChange={e => setUploadForm(f => ({ ...f, type: e.target.value }))}>
                  {CREATIVE_TYPES.map(t => (
                    <option key={t} value={t}>{t.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Platforms</label>
                <div className="flex gap-2 flex-wrap">
                  {['instagram', 'facebook', 'whatsapp', 'twitter'].map(p => (
                    <label key={p} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border cursor-pointer text-sm transition-all
                      ${uploadForm.platform.includes(p) ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>
                      <input type="checkbox" className="sr-only"
                        checked={uploadForm.platform.includes(p)}
                        onChange={() => togglePlatform(p)} />
                      <span className="font-medium capitalize">{p}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">File (Image or Video)</label>
                <div className={`relative border-2 border-dashed rounded-xl transition-all overflow-hidden
                  ${selectedFile ? 'border-primary-400 bg-primary-50' : 'border-slate-200 hover:border-primary-300 hover:bg-slate-50'}`}>
                  {previewUrl && selectedFile?.type.startsWith('image') ? (
                    <>
                      <img src={previewUrl} alt="preview" className="w-full h-48 object-cover" />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <span className="text-white text-sm font-semibold bg-black/40 px-3 py-1 rounded-lg">Change file</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 px-4 text-center pointer-events-none">
                      <Upload size={28} className={selectedFile ? 'text-primary-500' : 'text-slate-300'} />
                      <p className="mt-2 text-sm font-semibold text-slate-600">
                        {selectedFile ? selectedFile.name : 'Click or drag to upload'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">Images & videos up to 10MB</p>
                    </div>
                  )}
                  <input type="file" accept="image/*,video/*" onChange={onFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-slate-100">
              <button onClick={() => { setShowUpload(false); setSelectedFile(null); setPreviewUrl(null); }}
                className="flex-1 btn-ghost text-sm">Cancel</button>
              <button onClick={handleUpload}
                disabled={uploading || !uploadForm.clientId || !uploadForm.title || !selectedFile}
                className="flex-1 btn-primary text-sm gap-2 disabled:opacity-60">
                {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                {uploading ? 'Uploading...' : 'Upload & Queue'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Bulk Upload modal ── */}
      {showBulk && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 flex-shrink-0">
              <div>
                <h2 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                  <Layers size={20} className="text-primary-600" /> Bulk Upload
                </h2>
                <p className="text-slate-500 text-sm mt-0.5">Upload multiple creatives for one client at once.</p>
              </div>
              <button onClick={closeBulk} disabled={bulkRunning}
                className="text-slate-400 hover:text-slate-700 disabled:opacity-40">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              {/* Client + type row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Client *</label>
                  <select className="input" value={bulkClientId}
                    onChange={e => setBulkClientId(e.target.value)} disabled={bulkRunning}>
                    <option value="">Select client...</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.businessName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Creative Type</label>
                  <select className="input" value={bulkType}
                    onChange={e => setBulkType(e.target.value)} disabled={bulkRunning}>
                    {CREATIVE_TYPES.map(t => (
                      <option key={t} value={t}>{t.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Drop zone for adding more files */}
              {!bulkDone && (
                <div className="relative border-2 border-dashed border-primary-200 rounded-xl bg-primary-50/40 hover:bg-primary-50 transition-colors overflow-hidden">
                  <div className="flex flex-col items-center justify-center py-6 text-center pointer-events-none">
                    <Upload size={24} className="text-primary-400 mb-2" />
                    <p className="text-sm font-semibold text-slate-700">
                      Click to add files <span className="text-slate-400 font-normal">or drag & drop</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">Select multiple images or videos</p>
                  </div>
                  <input type="file" accept="image/*,video/*" multiple onChange={onBulkFilesChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                </div>
              )}

              {/* File list */}
              {bulkItems.length > 0 && (
                <div className="space-y-2">
                  {/* Progress summary when running */}
                  {(bulkRunning || bulkDone) && (
                    <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold
                      ${bulkDone ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800'}`}>
                      {bulkRunning
                        ? <><Loader2 size={15} className="animate-spin" /> Uploading {bulkDoneCount + 1} of {bulkItems.length}…</>
                        : <><CheckCircle2 size={15} /> Done — {bulkDoneCount} uploaded{bulkErrorCount > 0 ? `, ${bulkErrorCount} failed` : ''}</>
                      }
                    </div>
                  )}

                  {bulkItems.map((item, idx) => (
                    <div key={idx} className={`flex items-center gap-3 p-3 rounded-xl border transition-all
                      ${item.status === 'done'      ? 'border-green-200 bg-green-50/40' :
                        item.status === 'error'     ? 'border-red-200 bg-red-50/40' :
                        item.status === 'uploading' ? 'border-amber-200 bg-amber-50/40' :
                        'border-slate-200 bg-white'}`}>
                      {/* Thumbnail */}
                      <div className="flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden bg-slate-100">
                        {item.file.type.startsWith('image') ? (
                          <img src={item.previewUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">Video</div>
                        )}
                      </div>

                      {/* Title input */}
                      <input
                        value={item.title}
                        onChange={e => updateBulkTitle(idx, e.target.value)}
                        disabled={bulkRunning || item.status === 'done'}
                        className="flex-1 text-sm font-medium bg-transparent border-0 outline-none focus:bg-white focus:border focus:border-slate-200 rounded-lg px-2 py-1 transition-all disabled:text-slate-400"
                        placeholder="Creative title"
                      />

                      {/* Status icon */}
                      <div className="flex-shrink-0 w-7 flex items-center justify-center">
                        {item.status === 'done'      && <CheckCircle2 size={16} className="text-green-600" />}
                        {item.status === 'uploading' && <Loader2 size={16} className="animate-spin text-amber-500" />}
                        {item.status === 'error'     && <span title={item.error}><XCircle size={16} className="text-red-500" /></span>}
                        {item.status === 'pending' && !bulkRunning && (
                          <button onClick={() => removeBulkItem(idx)}
                            className="text-slate-300 hover:text-red-500 transition-colors">
                            <X size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {bulkItems.length === 0 && (
                <p className="text-center text-slate-400 text-sm py-4">No files added yet.</p>
              )}
            </div>

            <div className="flex gap-3 p-6 border-t border-slate-100 flex-shrink-0">
              <button onClick={closeBulk} disabled={bulkRunning}
                className="flex-1 btn-ghost text-sm disabled:opacity-40">
                {bulkDone ? 'Close' : 'Cancel'}
              </button>
              {!bulkDone && (
                <button onClick={runBulkUpload}
                  disabled={bulkRunning || !bulkClientId || bulkPendingCount === 0}
                  className="flex-1 btn-primary text-sm gap-2 disabled:opacity-60">
                  {bulkRunning
                    ? <><Loader2 size={15} className="animate-spin" /> Uploading {bulkDoneCount}/{bulkItems.length}</>
                    : <><Upload size={15} /> Upload {bulkItems.length > 0 ? `${bulkPendingCount} ` : ''}Creative{bulkPendingCount !== 1 ? 's' : ''}</>
                  }
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
