'use client';

import { useEffect, useState } from 'react';

const KINDS = [
  ['mind', 'Mind'],
  ['kurzus', 'Videókurzus'],
  ['zseb', 'Zsebcsomag'],
  ['ingyenes', 'Ingyenes'],
] as const;

// Tudástár: kereső + szűrőgombok. A szerver rendereli a kártyákat (data-tt-item, data-kind, data-q),
// itt csak elrejtjük, ami nem illik a szűrőre.
export function TudastarFilter() {
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<string>('mind');
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>('[data-tt-item]'));
    const c: Record<string, number> = { mind: items.length };
    for (const el of items) c[el.dataset.kind ?? ''] = (c[el.dataset.kind ?? ''] ?? 0) + 1;
    setCounts(c);
  }, []);

  useEffect(() => {
    const needle = q.trim().toLowerCase();
    let shown = 0;
    document.querySelectorAll<HTMLElement>('[data-tt-item]').forEach((el) => {
      const ok = (kind === 'mind' || el.dataset.kind === kind) && (!needle || (el.dataset.q ?? '').includes(needle));
      el.hidden = !ok;
      if (ok) shown++;
    });
    const empty = document.querySelector<HTMLElement>('.tt-empty');
    if (empty) empty.hidden = shown > 0;
  }, [q, kind]);

  return (
    <div className="tt-filter">
      <label className="tt-search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Mit szeretnél megcsinálni? pl. karusszel, skill" aria-label="Keresés az anyagok között" />
      </label>
      <div className="tt-chips" role="group" aria-label="Szűrés típus szerint">
        {KINDS.filter(([k]) => k === 'mind' || counts[k]).map(([k, label]) => (
          <button key={k} type="button" className={kind === k ? 'on' : undefined} aria-pressed={kind === k} onClick={() => setKind(k)}>
            {label}{counts[k] ? <span>{counts[k]}</span> : null}
          </button>
        ))}
      </div>
    </div>
  );
}
