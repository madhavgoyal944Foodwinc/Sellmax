'use client';
import { useState, useEffect, useCallback } from 'react';
import { Users, Plus, Download, Upload, MessageCircle, Search, Tag, Trash2, X } from 'lucide-react';

type Contact = {
  id:    string;
  name:  string;
  phone: string;
  email: string | null;
  source: string;
  tags:  string[];
  notes: string | null;
  lastContactedAt: string | null;
  createdAt: string;
};

const SOURCE_BADGE: Record<string, string> = {
  MANUAL:   'bg-slate-100 text-slate-600',
  LEAD:     'bg-blue-100 text-blue-700',
  BOOKING:  'bg-purple-100 text-purple-700',
  ORDER:    'bg-green-100 text-green-700',
  IMPORT:   'bg-amber-100 text-amber-700',
};

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

export default function ContactsPage() {
  const [contacts, setContacts]     = useState<Contact[]>([]);
  const [total, setTotal]           = useState(0);
  const [allTags, setAllTags]       = useState<string[]>([]);
  const [loading, setLoading]       = useState(true);
  const [importing, setImporting]   = useState(false);
  const [q, setQ]                   = useState('');
  const [tagFilter, setTagFilter]   = useState('');
  const [showAdd, setShowAdd]       = useState(false);
  const [waMsg, setWaMsg]           = useState('');
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [selected, setSelected]     = useState<Set<string>>(new Set());
  const [addForm, setAddForm]       = useState({ name: '', phone: '', email: '', tags: '', notes: '' });
  const [addError, setAddError]     = useState('');
  const [savingAdd, setSavingAdd]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q)         params.set('q', q);
    if (tagFilter) params.set('tag', tagFilter);
    const res  = await fetch(`/api/contacts?${params}`);
    const data = await res.json();
    if (res.ok) { setContacts(data.contacts ?? []); setTotal(data.total ?? 0); setAllTags(data.allTags ?? []); }
    setLoading(false);
  }, [q, tagFilter]);

  useEffect(() => { load(); }, [load]);

  async function importContacts() {
    setImporting(true);
    const res  = await fetch('/api/contacts/import', { method: 'POST' });
    const data = await res.json();
    if (res.ok) { alert(`Imported! Total contacts: ${data.total}`); await load(); }
    setImporting(false);
  }

  async function deleteContact(id: string) {
    if (!confirm('Delete this contact?')) return;
    await fetch(`/api/contacts/${id}`, { method: 'DELETE' });
    await load();
  }

  async function addContact(e: React.FormEvent) {
    e.preventDefault();
    setSavingAdd(true); setAddError('');
    const res = await fetch('/api/contacts', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name:  addForm.name,
        phone: addForm.phone,
        email: addForm.email || undefined,
        tags:  addForm.tags ? addForm.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        notes: addForm.notes || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) { setAddError(data.error ?? 'Failed'); }
    else { setShowAdd(false); setAddForm({ name: '', phone: '', email: '', tags: '', notes: '' }); await load(); }
    setSavingAdd(false);
  }

  function toggleSelect(id: string) {
    setSelected(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
  }

  function selectAll() {
    setSelected(contacts.length === selected.size ? new Set() : new Set(contacts.map(c => c.id)));
  }

  function exportCSV() {
    const rows = [['Name','Phone','Email','Source','Tags','Added']];
    contacts.forEach(c => rows.push([c.name, c.phone, c.email ?? '', c.source, c.tags.join(';'), new Date(c.createdAt).toLocaleDateString('en-IN')]));
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const a   = document.createElement('a');
    a.href    = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'contacts.csv';
    a.click();
  }

  const broadcastTargets = selected.size > 0
    ? contacts.filter(c => selected.has(c.id))
    : contacts;

  function openWhatsApp(c: Contact) {
    const phone = c.phone.replace(/\D/g, '');
    const wa    = phone.startsWith('91') && phone.length === 12 ? phone : '91' + phone.slice(-10);
    const msg   = waMsg.replace('{name}', c.name);
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, '_blank');
    // Mark as contacted
    fetch(`/api/contacts/${c.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lastContactedAt: new Date().toISOString() }),
    }).catch(() => {});
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Contacts</h1>
          <p className="text-slate-500 text-sm">{total} contacts · Your customer database.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportCSV} className="btn-secondary text-sm gap-2"><Download size={14} /> Export CSV</button>
          <button onClick={importContacts} disabled={importing} className="btn-secondary text-sm gap-2">
            <Upload size={14} /> {importing ? 'Importing…' : 'Sync from Leads/Bookings'}
          </button>
          <button onClick={() => setShowAdd(true)} className="btn-primary text-sm gap-2"><Plus size={14} /> Add Contact</button>
        </div>
      </div>

      {/* Filters + broadcast row */}
      <div className="card p-4">
        <div className="flex gap-3 flex-wrap items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, phone, email…" className="pl-9 input-field w-full text-sm" />
          </div>
          {allTags.length > 0 && (
            <select value={tagFilter} onChange={e => setTagFilter(e.target.value)} className="input-field text-sm">
              <option value="">All tags</option>
              {allTags.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          )}
          {contacts.length > 0 && (
            <button onClick={() => setShowBroadcast(true)} className="btn-primary text-sm gap-2 bg-green-600 hover:bg-green-700">
              <MessageCircle size={14} />
              WhatsApp {selected.size > 0 ? `${selected.size} selected` : 'All'}
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading contacts…</div>
        ) : contacts.length === 0 ? (
          <div className="p-16 text-center">
            <Users size={40} className="mx-auto text-slate-300 mb-4" />
            <h3 className="font-bold text-slate-700 mb-1">No contacts yet</h3>
            <p className="text-slate-400 text-sm mb-4">Import from your leads, bookings & orders, or add manually.</p>
            <button onClick={importContacts} className="btn-primary text-sm">Sync from Leads & Bookings</button>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="p-3 text-left w-8">
                  <input type="checkbox" checked={selected.size === contacts.length} onChange={selectAll} className="rounded" />
                </th>
                <th className="p-3 text-left font-semibold text-slate-600">Name</th>
                <th className="p-3 text-left font-semibold text-slate-600">Phone</th>
                <th className="p-3 text-left font-semibold text-slate-600 hidden sm:table-cell">Source</th>
                <th className="p-3 text-left font-semibold text-slate-600 hidden md:table-cell">Tags</th>
                <th className="p-3 text-left font-semibold text-slate-600 hidden lg:table-cell">Added</th>
                <th className="p-3 text-right font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {contacts.map(c => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="p-3">
                    <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggleSelect(c.id)} className="rounded" />
                  </td>
                  <td className="p-3">
                    <div className="font-semibold text-slate-900">{c.name}</div>
                    {c.email && <div className="text-xs text-slate-400">{c.email}</div>}
                  </td>
                  <td className="p-3 font-mono text-slate-700">{c.phone}</td>
                  <td className="p-3 hidden sm:table-cell">
                    <span className={`badge text-xs ${SOURCE_BADGE[c.source] ?? 'bg-slate-100 text-slate-600'}`}>{c.source.charAt(0) + c.source.slice(1).toLowerCase()}</span>
                  </td>
                  <td className="p-3 hidden md:table-cell">
                    <div className="flex gap-1 flex-wrap">
                      {c.tags.map(t => <span key={t} className="badge text-xs bg-primary-50 text-primary-700">{t}</span>)}
                    </div>
                  </td>
                  <td className="p-3 text-slate-400 text-xs hidden lg:table-cell">{timeAgo(c.createdAt)}</td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => { setWaMsg('Hi {name}! 👋'); setSelected(new Set([c.id])); setShowBroadcast(true); }}
                        className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg"
                        title="WhatsApp"
                      ><MessageCircle size={15} /></button>
                      <button onClick={() => deleteContact(c.id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add contact modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">Add Contact</h2>
              <button onClick={() => setShowAdd(false)}><X size={20} className="text-slate-400" /></button>
            </div>
            <form onSubmit={addContact} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Name *</label>
                <input required value={addForm.name} onChange={e => setAddForm(f=>({...f,name:e.target.value}))} className="input-field w-full text-sm" placeholder="Ramesh Kumar" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Phone *</label>
                <input required value={addForm.phone} onChange={e => setAddForm(f=>({...f,phone:e.target.value}))} className="input-field w-full text-sm" placeholder="9876543210" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Email (optional)</label>
                <input type="email" value={addForm.email} onChange={e => setAddForm(f=>({...f,email:e.target.value}))} className="input-field w-full text-sm" placeholder="email@example.com" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Tags (comma-separated)</label>
                <input value={addForm.tags} onChange={e => setAddForm(f=>({...f,tags:e.target.value}))} className="input-field w-full text-sm" placeholder="vip, wholesale, repeat" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Notes (optional)</label>
                <textarea value={addForm.notes} onChange={e => setAddForm(f=>({...f,notes:e.target.value}))} className="input-field w-full text-sm resize-none" rows={2} />
              </div>
              {addError && <div className="text-red-500 text-xs">{addError}</div>}
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary flex-1 text-sm">Cancel</button>
                <button type="submit" disabled={savingAdd} className="btn-primary flex-1 text-sm">{savingAdd ? 'Saving…' : 'Add Contact'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp broadcast modal */}
      {showBroadcast && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowBroadcast(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">📱 WhatsApp Broadcast</h2>
              <button onClick={() => setShowBroadcast(false)}><X size={20} className="text-slate-400" /></button>
            </div>
            <p className="text-sm text-slate-500 mb-4">
              Sending to <strong>{broadcastTargets.length} contacts</strong>. WhatsApp will open for each contact — click Send in each chat.
              <br />Use <code className="bg-slate-100 px-1 rounded">{'{name}'}</code> to personalise.
            </p>
            <textarea
              value={waMsg}
              onChange={e => setWaMsg(e.target.value)}
              placeholder="Hi {name}! 👋 We have a special offer for you…"
              rows={5}
              className="input-field w-full text-sm mb-4 resize-none"
            />
            <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-500 mb-4">
              <strong>Preview:</strong> {waMsg.replace('{name}', broadcastTargets[0]?.name ?? 'Customer')}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowBroadcast(false)} className="btn-secondary flex-1 text-sm">Cancel</button>
              <button
                onClick={() => broadcastTargets.forEach((c, i) => setTimeout(() => openWhatsApp(c), i * 1500))}
                disabled={!waMsg.trim() || broadcastTargets.length === 0}
                className="btn-primary flex-1 text-sm bg-green-600 hover:bg-green-700"
              >
                Send to {broadcastTargets.length} contacts →
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-2 text-center">Opens WhatsApp for each contact with a 1.5s gap to avoid getting flagged as spam.</p>
          </div>
        </div>
      )}
    </div>
  );
}
