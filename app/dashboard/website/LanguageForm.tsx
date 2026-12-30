'use client';
import { useState } from 'react';
import { LANG_NAMES, type LangCode } from '@/app/sites/[slug]/templates/translations';

export default function LanguageForm({ current }: { current: string }) {
  const [lang, setLang] = useState<LangCode>((current as LangCode) in LANG_NAMES ? (current as LangCode) : 'en');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save(newLang: LangCode) {
    setLang(newLang);
    setSaving(true);
    setSaved(false);
    await fetch('/api/client/website', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: newLang }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500">Choose the primary language for button labels and CTAs on your website.</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {(Object.entries(LANG_NAMES) as [LangCode, string][]).map(([code, name]) => (
          <button
            key={code}
            onClick={() => save(code)}
            disabled={saving}
            className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
              lang === code
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white text-slate-700 border-slate-200 hover:border-primary-400'
            }`}
          >
            {name}
          </button>
        ))}
      </div>
      {saving && <p className="text-xs text-slate-400">Saving…</p>}
      {saved  && <p className="text-xs text-green-600">Saved!</p>}
    </div>
  );
}
