'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { Users, Phone, Mail, MessageSquare, Loader2, Search, Plus, Download, LayoutList, Columns3, Radio } from 'lucide-react';
import toast from 'react-hot-toast';
import { statusColor, timeAgo } from '@/lib/utils';

type Lead = {
  id: string; name: string; phone: string | null; email: string | null;
  message: string | null; source: string; status: string; notes: string | null;
  createdAt: string; updatedAt: string;
};

const STATUSES = ['NEW','CONTACTED','QUALIFIED','PROPOSAL_SENT','CONVERTED','LOST','JUNK'];

const BOARD_COLUMNS: Array<{ key: string; label: string; color: string; bg: string }> = [
  { key: 'NEW',           label: 'New',           color: 'text-blue-700',   bg: 'bg-blue-50 border-blue-200' },
  { key: 'CONTACTED',     label: 'Contacted',     color: 'text-amber-700',  bg: 'bg-amber-50 border-amber-200' },
  { key: 'QUALIFIED',     label: 'Qualified',     color: 'text-sky-700',    bg: 'bg-sky-50 border-sky-200' },
  { key: 'PROPOSAL_SENT', label: 'Proposal Sent', color: 'text-indigo-700', bg: 'bg-indigo-50 border-indigo-200' },
  { key: 'CONVERTED',     label: 'Converted',     color: 'text-green-700',  bg: 'bg-green-50 border-green-200' },
];

function LeadsBoard({ leads, onSelect, onUpdate }: {
  leads:    Lead[];
  onSelect: (lead: Lead) => void;
  onUpdate: (id: string, updates: Record<string, string>) => void;
}) {
  const SOURCE_SHORT: Record<string, string> = {
    WEBSITE: 'Web', META_ADS: 'Meta', GOOGLE_ADS: 'Google',
    WHATSAPP: 'WA', MANUAL: 'Manual', REFERRAL: 'Ref',
  };

  const dragId  = useRef<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);

  function onDragStart(id: string) {
    dragId.current = id;
  }

  function onDragOver(e: React.DragEvent, colKey: string) {
    e.preventDefault();
    setDragOver(colKey);
  }

  function onDrop(e: React.DragEvent, colKey: string) {
    e.preventDefault();
    setDragOver(null);
    if (dragId.current) {
      const lead = leads.find(l => l.id === dragId.current);
      if (lead && lead.status !== colKey) {
        onUpdate(dragId.current, { status: colKey });
      }
    }
    dragId.current = null;
  }

  const allColumns = [
    ...BOARD_COLUMNS,
    { key: 'LOST',  label: 'Lost / Junk', color: 'text-slate-500', bg: 'bg-slate-50 border-slate-200', isLost: true },
  ];

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex gap-3 min-w-max">
        {allColumns.map(col => {
          const colLeads = col.key === 'LOST'
            ? leads.filter(l => l.status === 'LOST' || l.status === 'JUNK')
            : leads.filter(l => l.status === col.key);
          const isOver = dragOver === col.key;

          return (
            <div key={col.key} className="w-56 flex-shrink-0"
              onDragOver={e => onDragOver(e, col.key)}
              onDragLeave={() => setDragOver(null)}
              onDrop={e => onDrop(e, col.key)}>

              {/* Column header */}
              <div className={`flex items-center justify-between px-3 py-2 rounded-xl mb-2 border ${col.bg}
                ${isOver ? 'ring-2 ring-primary-400 ring-offset-1' : ''}`}>
                <span className={`text-xs font-bold ${col.color}`}>{col.label}</span>
                <span className={`text-xs font-black ${col.color}`}>{colLeads.length}</span>
              </div>

              {/* Drop zone */}
              <div className={`space-y-2 min-h-[80px] rounded-xl transition-colors p-1 -m-1
                ${isOver ? 'bg-primary-50/60 ring-1 ring-primary-300 ring-dashed' : ''}`}>
                {colLeads.map(lead => (
                  <div key={lead.id}
                    draggable
                    onDragStart={() => onDragStart(lead.id)}
                    onDragEnd={() => { dragId.current = null; setDragOver(null); }}
                    onClick={() => onSelect(lead)}
                    className={`bg-white border border-slate-200 rounded-xl p-3 cursor-grab active:cursor-grabbing
                      hover:shadow-md hover:border-primary-200 transition-all group select-none
                      ${'isLost' in col && col.isLost ? 'opacity-60 hover:opacity-100' : ''}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs flex-shrink-0">
                        {lead.name[0]}
                      </div>
                      <div className="font-semibold text-slate-900 text-xs truncate">{lead.name}</div>
                    </div>
                    {lead.phone && (
                      <div className="text-slate-400 text-xs mb-1 truncate">{lead.phone}</div>
                    )}
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-medium">
                        {SOURCE_SHORT[lead.source] ?? lead.source}
                      </span>
                      <span className="text-slate-300 text-xs">{timeAgo(new Date(lead.createdAt))}</span>
                    </div>
                  </div>
                ))}
                {colLeads.length === 0 && (
                  <div className={`border-2 border-dashed rounded-xl p-4 text-center text-xs transition-colors
                    ${isOver ? 'border-primary-300 text-primary-400 bg-primary-50' : 'border-slate-200 text-slate-300'}`}>
                    {isOver ? 'Drop here' : 'No leads'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
const SOURCES  = ['WEBSITE','META_ADS','GOOGLE_ADS','WHATSAPP','MANUAL','REFERRAL'];

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterSource, setFilterSource] = useState('');
  const [selected, setSelected] = useState<Lead | null>(null);
  const [updating, setUpdating] = useState(false);
  const [notes, setNotes] = useState('');
  const [addModal, setAddModal]       = useState(false);
  const [viewMode, setViewMode]       = useState<'list' | 'board'>('list');
  const [newLead, setNewLead]         = useState({ name: '', phone: '', email: '', message: '' });
  const [adding, setAdding]           = useState(false);
  const [selected2, setSelected2]     = useState<Set<string>>(new Set());
  const [broadcastOpen, setBroadcast] = useState(false);
  const [broadcastMsg, setBroadcastMsg] = useState('');

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.set('status', filterStatus);
      if (filterSource) params.set('source', filterSource);
      const res = await fetch(`/api/leads?${params}`);
      const data = await res.json();
      setLeads(data.leads ?? []);
    } catch {
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterSource]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  const filtered = leads.filter(l =>
    !search || l.name.toLowerCase().includes(search.toLowerCase()) ||
    (l.phone ?? '').includes(search) || (l.email ?? '').toLowerCase().includes(search.toLowerCase())
  );

  async function updateLead(id: string, updates: Record<string, string>) {
    setUpdating(true);
    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error();
      toast.success('Lead updated');
      fetchLeads();
      if (selected?.id === id) setSelected(l => l ? { ...l, ...updates } as Lead : null);
    } catch {
      toast.error('Update failed');
    } finally {
      setUpdating(false);
    }
  }

  function exportCSV() {
    const headers = ['Name', 'Phone', 'Email', 'Source', 'Status', 'Message', 'Notes', 'Date'];
    const rows = filtered.map(l => [
      l.name,
      l.phone ?? '',
      l.email ?? '',
      l.source,
      l.status,
      l.message ?? '',
      l.notes ?? '',
      new Date(l.createdAt).toLocaleDateString('en-IN'),
    ]);
    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} lead${filtered.length !== 1 ? 's' : ''}`);
  }

  async function addManualLead() {
    setAdding(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newLead, source: 'MANUAL' }),
      });
      if (!res.ok) throw new Error();
      toast.success('Lead added');
      setAddModal(false);
      setNewLead({ name: '', phone: '', email: '', message: '' });
      fetchLeads();
    } catch {
      toast.error('Could not add lead');
    } finally {
      setAdding(false);
    }
  }

  // Stats
  const stats = {
    total:     leads.length,
    new:       leads.filter(l => l.status === 'NEW').length,
    qualified: leads.filter(l => l.status === 'QUALIFIED').length,
    converted: leads.filter(l => l.status === 'CONVERTED').length,
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Leads & Enquiries</h1>
          <p className="text-slate-500 text-sm mt-0.5">Track and manage all enquiries from website, ads and WhatsApp.</p>
        </div>
        <div className="flex gap-2">
          {/* View toggle */}
          <div className="flex border border-slate-200 rounded-xl overflow-hidden">
            <button onClick={() => setViewMode('list')}
              title="List view"
              className={`px-2.5 py-2 transition-colors ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
              <LayoutList size={15} />
            </button>
            <button onClick={() => setViewMode('board')}
              title="Board view"
              className={`px-2.5 py-2 transition-colors ${viewMode === 'board' ? 'bg-primary-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
              <Columns3 size={15} />
            </button>
          </div>
          {selected2.size > 0 && (
            <button onClick={() => setBroadcast(true)}
              className="btn-secondary text-sm gap-2 bg-green-600 hover:bg-green-700 text-white border-0">
              <Radio size={14} /> Broadcast ({selected2.size})
            </button>
          )}
          {filtered.length > 0 && (
            <button onClick={exportCSV} className="btn-ghost text-sm gap-2">
              <Download size={14} /> Export CSV
            </button>
          )}
          <button onClick={() => setAddModal(true)} className="btn-primary text-sm gap-2">
            <Plus size={15} /> Add Lead
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total',     value: stats.total,     color: 'text-slate-900' },
          { label: 'New',       value: stats.new,       color: 'text-primary-600' },
          { label: 'Qualified', value: stats.qualified, color: 'text-blue-600' },
          { label: 'Converted', value: stats.converted, color: 'text-green-600' },
        ].map(s => (
          <div key={s.label} className="stat-card text-center">
            <div className={`text-2xl font-black font-display ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="input pl-9" placeholder="Search by name, phone or email..." />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="input w-full sm:w-40 text-sm">
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
        <select value={filterSource} onChange={e => setFilterSource(e.target.value)}
          className="input w-full sm:w-40 text-sm">
          <option value="">All Sources</option>
          {SOURCES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
      </div>

      {/* Board view */}
      {viewMode === 'board' && !loading && (
        <LeadsBoard leads={filtered} onSelect={lead => { setSelected(lead); setNotes(lead.notes ?? ''); }} onUpdate={updateLead} />
      )}

      {/* Leads table */}
      {viewMode === 'list' && (
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-4 py-3 w-10">
                  <input type="checkbox"
                    className="rounded border-slate-300 text-primary-600"
                    checked={filtered.length > 0 && filtered.every(l => selected2.has(l.id))}
                    onChange={e => setSelected2(e.target.checked ? new Set(filtered.map(l => l.id)) : new Set())}
                  />
                </th>
                <th className="text-left px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Lead</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider hidden md:table-cell">Source</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Message</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Time</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-100">
                    <td colSpan={6} className="px-5 py-4">
                      <div className="skeleton h-5 w-full" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16">
                    <Users size={32} className="mx-auto mb-3 text-slate-200" />
                    <div className="text-slate-500 font-medium">No leads found</div>
                    <div className="text-slate-400 text-xs mt-1">Leads from your website and ads will appear here.</div>
                  </td>
                </tr>
              ) : (
                filtered.map(lead => (
                  <tr key={lead.id} className="table-row cursor-pointer" onClick={() => { setSelected(lead); setNotes(lead.notes ?? ''); }}>
                    <td className="px-4 py-3.5" onClick={e => e.stopPropagation()}>
                      <input type="checkbox"
                        className="rounded border-slate-300 text-primary-600"
                        checked={selected2.has(lead.id)}
                        onChange={e => setSelected2(prev => {
                          const next = new Set(prev);
                          if (e.target.checked) next.add(lead.id); else next.delete(lead.id);
                          return next;
                        })}
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs flex-shrink-0">
                          {lead.name[0]}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">{lead.name}</div>
                          <div className="text-slate-400 text-xs">{lead.phone ?? lead.email ?? '—'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 hidden md:table-cell">
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-lg font-medium">
                        {lead.source.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={lead.status}
                        onClick={e => e.stopPropagation()}
                        onChange={e => updateLead(lead.id, { status: e.target.value })}
                        className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500 ${statusColor(lead.status)}`}>
                        {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 hidden lg:table-cell">
                      <div className="text-slate-500 text-xs truncate max-w-48">{lead.message ?? '—'}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-slate-400 text-xs whitespace-nowrap">{timeAgo(new Date(lead.createdAt))}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      {lead.phone && (
                        <a href={`https://wa.me/91${lead.phone}?text=Hi ${lead.name}, thanks for your enquiry!`}
                          target="_blank" rel="noopener"
                          onClick={e => e.stopPropagation()}
                          className="text-green-600 hover:text-green-700 p-1.5 rounded-lg hover:bg-green-50 transition-colors">
                          <Phone size={14} />
                        </a>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      )}

      {/* Lead detail drawer */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center sm:justify-end p-4 sm:p-0">
          <div className="bg-white w-full sm:w-96 sm:h-full sm:rounded-none rounded-2xl overflow-auto shadow-2xl animate-slide-up sm:animate-none">
            <div className="sticky top-0 bg-white border-b border-slate-200 p-5 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Lead Details</h3>
              <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-700 text-xl leading-none">×</button>
            </div>
            <div className="p-5 space-y-5">
              {/* Identity */}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-xl font-black">
                  {selected.name[0]}
                </div>
                <div>
                  <div className="text-lg font-bold text-slate-900">{selected.name}</div>
                  <span className={`badge text-xs ${statusColor(selected.status)}`}>{selected.status.replace(/_/g, ' ')}</span>
                </div>
              </div>
              {/* Contact */}
              <div className="space-y-2">
                {selected.phone && (
                  <a href={`tel:${selected.phone}`} className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
                    <Phone size={15} className="text-slate-400" /> {selected.phone}
                  </a>
                )}
                {selected.email && (
                  <a href={`mailto:${selected.email}`} className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
                    <Mail size={15} className="text-slate-400" /> {selected.email}
                  </a>
                )}
                {selected.message && (
                  <div className="flex gap-2 text-sm text-slate-600">
                    <MessageSquare size={15} className="text-slate-400 flex-shrink-0 mt-0.5" />
                    <span>{selected.message}</span>
                  </div>
                )}
              </div>
              {/* Meta */}
              <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-1 text-slate-500">
                <div className="flex justify-between"><span>Source</span><span className="font-semibold text-slate-700">{selected.source.replace(/_/g, ' ')}</span></div>
                <div className="flex justify-between"><span>Received</span><span className="font-semibold text-slate-700">{timeAgo(new Date(selected.createdAt))}</span></div>
              </div>
              {/* Change status */}
              <div>
                <label className="label text-xs">Update Status</label>
                <select value={selected.status}
                  onChange={e => updateLead(selected.id, { status: e.target.value })}
                  className="input text-sm">
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
              {/* Notes */}
              <div>
                <label className="label text-xs">Notes</label>
                <textarea value={notes} onChange={e => setNotes(e.target.value)}
                  className="input resize-none text-sm" rows={3}
                  placeholder="Add notes about this lead..." />
                <button onClick={() => updateLead(selected.id, { notes })} disabled={updating}
                  className="mt-2 w-full py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                  {updating && <Loader2 size={14} className="animate-spin" />}
                  Save Notes
                </button>
              </div>
              {/* WhatsApp CTA */}
              {selected.phone && (
                <a href={`https://wa.me/91${selected.phone}?text=Hi ${selected.name}, this is regarding your enquiry.`}
                  target="_blank" rel="noopener"
                  className="flex items-center justify-center gap-2 py-3 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold rounded-xl transition-colors text-sm">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  Chat on WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Broadcast Modal */}
      {broadcastOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl animate-slide-up space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">WhatsApp Broadcast</h3>
              <button onClick={() => setBroadcast(false)} className="text-slate-400 hover:text-slate-700 text-xl leading-none">×</button>
            </div>

            <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-800">
              <strong>{selected2.size} lead{selected2.size !== 1 ? 's' : ''}</strong> selected · {leads.filter(l => selected2.has(l.id) && l.phone).length} have phone numbers
            </div>

            <div>
              <label className="label">Message Template</label>
              <textarea
                className="input resize-none text-sm"
                rows={5}
                placeholder={`Hi {name}, thanks for your interest in our products/services! We'd love to help you. When would be a good time to connect?\n\n- Your Business Name`}
                value={broadcastMsg}
                onChange={e => setBroadcastMsg(e.target.value)}
              />
              <p className="text-xs text-slate-400 mt-1">Use <code className="bg-slate-100 px-1 rounded">{'{name}'}</code> to personalise with lead name.</p>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {leads.filter(l => selected2.has(l.id)).map(lead => (
                <div key={lead.id} className="flex items-center justify-between py-2 border-b border-slate-100">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{lead.name}</div>
                    <div className="text-xs text-slate-400">{lead.phone ?? 'No phone'}</div>
                  </div>
                  {lead.phone ? (
                    <a
                      href={`https://wa.me/91${lead.phone.replace(/\D/g,'')}?text=${encodeURIComponent(broadcastMsg.replace('{name}', lead.name) || `Hi ${lead.name}, thanks for your enquiry!`)}`}
                      target="_blank" rel="noopener"
                      className="text-xs bg-green-100 text-green-700 font-semibold px-3 py-1.5 rounded-lg hover:bg-green-200 transition-colors"
                    >
                      Open WA
                    </a>
                  ) : (
                    <span className="text-xs text-slate-300">No phone</span>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={() => setBroadcast(false)} className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 text-sm">
                Close
              </button>
              <button
                onClick={() => {
                  const phonedLeads = leads.filter(l => selected2.has(l.id) && l.phone);
                  phonedLeads.forEach(lead => {
                    const msg = broadcastMsg.replace('{name}', lead.name) || `Hi ${lead.name}, thanks for your enquiry!`;
                    window.open(`https://wa.me/91${lead.phone!.replace(/\D/g,'')}?text=${encodeURIComponent(msg)}`, '_blank');
                  });
                }}
                className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl text-sm transition-colors"
              >
                Open All WhatsApp ({leads.filter(l => selected2.has(l.id) && l.phone).length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Lead Modal */}
      {addModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-slide-up">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Add Manual Lead</h3>
            <div className="space-y-3">
              <div><label className="label">Name *</label><input value={newLead.name} onChange={e => setNewLead(l => ({ ...l, name: e.target.value }))} className="input" placeholder="Lead name" /></div>
              <div><label className="label">Phone</label><input value={newLead.phone} onChange={e => setNewLead(l => ({ ...l, phone: e.target.value }))} className="input" placeholder="Phone number" /></div>
              <div><label className="label">Email</label><input value={newLead.email} onChange={e => setNewLead(l => ({ ...l, email: e.target.value }))} className="input" placeholder="Email address" /></div>
              <div><label className="label">Message / Notes</label><textarea value={newLead.message} onChange={e => setNewLead(l => ({ ...l, message: e.target.value }))} className="input resize-none" rows={2} placeholder="What are they interested in?" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setAddModal(false)} className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50">Cancel</button>
              <button onClick={addManualLead} disabled={!newLead.name || adding}
                className="flex-1 py-2.5 btn-primary justify-center disabled:opacity-60">
                {adding && <Loader2 size={14} className="animate-spin" />}
                Add Lead
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
