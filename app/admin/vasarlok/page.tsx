import type { Metadata } from 'next';
import Link from 'next/link';
import { ConfirmButton } from '@/components/ConfirmButton';
import { requireAdmin } from '@/lib/auth';
import { formatDate, formatMoney } from '@/lib/format';
import { revokeAccess } from './actions';
import { loadPurchases, SOURCE_LABEL, type Purchase } from './data';

export const metadata: Metadata = { title: 'Vásárlók' };

type Props = { searchParams: Promise<Record<string, string | undefined>> };

const DAY = 864e5;
const gap = (g: string) => ({ '--gap': g }) as React.CSSProperties;
const bpMonth = (d: string | Date) => new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Europe/Budapest' }).slice(0, 7);
const isPaid = (p: Purchase) => p.source === 'stripe' && p.amount_huf > 0;
const bpDay = (d: string | Date) => new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Europe/Budapest' });
const validDay = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');
const daysAgo = (n: number) => bpDay(new Date(Date.now() - n * 864e5));
const SOURCES = [
  { key: '', label: 'Mind' },
  { key: 'stripe', label: 'Fizetős' },
  { key: 'manual', label: 'Kézi' },
  { key: 'free', label: 'Ingyenes' },
] as const;

type Person = { user_id: string; email: string; name: string; items: Purchase[]; paid: number; paidCount: number; last: string; first: string };

export default async function BuyersPage({ searchParams }: Props) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const [all, { data: subs }] = await Promise.all([loadPurchases(supabase), supabase.from('subscriptions').select('user_id, status')]);
  const members = new Set((subs ?? []).filter((s) => ['active', 'trialing'].includes(s.status)).map((s) => s.user_id as string));

  const view = sp.nezet === 'vevok' ? 'vevok' : 'vasarlasok';
  const q = (sp.q ?? '').trim().toLowerCase();
  const showBundled = sp.csomag === '1';
  const tol = validDay(sp.tol);
  const ig = validDay(sp.ig);
  const inRange = (iso: string) => (!tol || bpDay(iso) >= tol) && (!ig || bpDay(iso) <= ig);
  const base = all.filter((p) => inRange(p.created_at) && (showBundled || !p.fromBundle) && (!sp.kurzus || p.slug === sp.kurzus) && (!q || p.email.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)));
  const list = base.filter((p) => !sp.forras || p.source === sp.forras);
  const countBy = (k: string) => base.filter((p) => !k || p.source === k).length;

  // ── Összesítők (szűrés nélkül, a teljes adatból)
  const paid = all.filter(isPaid);
  const revenue = paid.reduce((s, p) => s + p.amount_huf, 0);
  const thisM = bpMonth(new Date());
  const revMonth = paid.filter((p) => bpMonth(p.created_at) === thisM).reduce((s, p) => s + p.amount_huf, 0);
  const rev30 = paid.filter((p) => Date.now() - new Date(p.created_at).getTime() < 30 * DAY);
  const paidByUser = paid.reduce((m, p) => m.set(p.user_id, (m.get(p.user_id) ?? 0) + 1), new Map<string, number>());
  const buyers = paidByUser.size;
  const returning = [...paidByUser.values()].filter((n) => n >= 2).length;
  const avg = paid.length ? Math.round(revenue / paid.length) : 0;
  const people = new Set(all.map((p) => p.user_id)).size;

  // ── Vevők nézet: személyenként összevonva
  const persons: Person[] = Array.from(
    list.reduce((m, p) => {
      const r = m.get(p.user_id) ?? { user_id: p.user_id, email: p.email, name: p.name, items: [], paid: 0, paidCount: 0, last: p.created_at, first: p.created_at };
      r.items.push(p);
      if (isPaid(p)) {
        r.paid += p.amount_huf;
        r.paidCount += 1;
      }
      if (p.created_at > r.last) r.last = p.created_at;
      if (p.created_at < r.first) r.first = p.created_at;
      return m.set(p.user_id, r);
    }, new Map<string, Person>()).values(),
  ).sort((a, b) => b.paid - a.paid || b.last.localeCompare(a.last));

  const courseOptions = Array.from(new Map(all.map((p) => [p.slug, p.course])).entries()).sort((a, b) => a[1].localeCompare(b[1], 'hu'));
  const params = { nezet: view === 'vevok' ? 'vevok' : undefined, q: sp.q, forras: sp.forras, kurzus: sp.kurzus, csomag: sp.csomag, tol: tol || undefined, ig: ig || undefined };
  const href = (over: Record<string, string | undefined>) => {
    const s = new URLSearchParams(Object.entries({ ...params, ...over }).filter(([, v]) => v) as [string, string][]).toString();
    return `/admin/vasarlok${s ? `?${s}` : ''}`;
  };
  const qs = new URLSearchParams(Object.entries({ q: sp.q, forras: sp.forras, kurzus: sp.kurzus, csomag: sp.csomag, tol: tol || undefined, ig: ig || undefined }).filter(([, v]) => v) as [string, string][]).toString();
  const filtered = !!(sp.q || sp.forras || sp.kurzus || sp.csomag || tol || ig);
  const today = bpDay(new Date());
  const presets = [
    { label: '30 nap', tol: daysAgo(29), ig: undefined },
    { label: '90 nap', tol: daysAgo(89), ig: undefined },
    { label: 'Ez a hónap', tol: `${today.slice(0, 7)}-01`, ig: undefined },
    { label: 'Idén', tol: `${today.slice(0, 4)}-01-01`, ig: undefined },
  ];
  const rangeSum = list.filter(isPaid).reduce((s2, p) => s2 + p.amount_huf, 0);

  return (
    <div className="page adm">
      {sp.megvonva && <div className="notice ok">A hozzáférést megvontuk. Ha pénzt is vissza kell adni, azt a Stripe-ban tudod (Payments → Refund).</div>}

      <header className="adm-head">
        <div className="stack" style={gap('6px')}>
          <span className="eyebrow">Bevétel</span>
          <h1 className="h2" style={{ margin: 0 }}>Vásárlók</h1>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>Kurzusvásárlások, workshop-jegyek, mentorprogram, kézi hozzáférések és ingyenes beiratkozások. Az előfizetéseket az <Link href="/admin/elofizetok">Előfizetők</Link> oldal mutatja.</p>
        </div>
        <a className="btn light" href={`/admin/vasarlok/export${qs ? `?${qs}` : ''}`}>CSV letöltése</a>
      </header>

      <section className="adm-kpis">
        <div className="adm-kpi">
          <span className="label">Bevétel · összesen</span>
          <span className="value">{formatMoney(revenue)}</span>
          <span className="adm-kpi-sub">E hónapban: {formatMoney(revMonth)}</span>
        </div>
        <div className="adm-kpi">
          <span className="label">Fizetős vásárlás</span>
          <span className="value">{paid.length}</span>
          <span className="adm-kpi-sub">{rev30.length} az elmúlt 30 napban</span>
        </div>
        <div className="adm-kpi">
          <span className="label">Fizető vevő</span>
          <span className="value">{buyers}</span>
          <span className="adm-kpi-sub">{returning} visszatérő (2+ vásárlás)</span>
        </div>
        <div className="adm-kpi">
          <span className="label">Átlagos vásárlás</span>
          <span className="value">{formatMoney(avg)}</span>
          <span className="adm-kpi-sub">{people} tanuló összesen</span>
        </div>
      </section>

      <section className="card stack" style={gap('16px')}>
        <div className="vb-bar">
          <div className="vb-tabs" role="tablist" aria-label="Nézet">
            <Link href={href({ nezet: undefined })} className={view === 'vasarlasok' ? 'on' : ''} role="tab" aria-selected={view === 'vasarlasok'}>Vásárlások</Link>
            <Link href={href({ nezet: 'vevok' })} className={view === 'vevok' ? 'on' : ''} role="tab" aria-selected={view === 'vevok'}>Vevők</Link>
          </div>
          <div className="vb-chips" aria-label="Forrás">
            {SOURCES.map((s) => (
              <Link key={s.key} href={href({ forras: s.key || undefined })} className={(sp.forras ?? '') === s.key ? 'on' : ''}>
                {s.label} <span>{countBy(s.key)}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="vb-presets" aria-label="Gyors időszak">
          <span className="muted">Időszak:</span>
          {presets.map((pr) => (
            <Link key={pr.label} href={href({ tol: pr.tol, ig: pr.ig })} className={tol === pr.tol && !ig ? 'on' : ''}>{pr.label}</Link>
          ))}
          <Link href={href({ tol: undefined, ig: undefined })} className={!tol && !ig ? 'on' : ''}>Mind</Link>
        </div>

        <form className="vb-filters" method="get">
          {view === 'vevok' && <input type="hidden" name="nezet" value="vevok" />}
          {sp.forras && <input type="hidden" name="forras" value={sp.forras} />}
          <input className="input" name="q" defaultValue={sp.q ?? ''} placeholder="Keresés névre vagy e-mailre" aria-label="Keresés" />
          <select className="select" name="kurzus" defaultValue={sp.kurzus ?? ''} aria-label="Kurzus">
            <option value="">Minden kurzus</option>
            {courseOptions.map(([slug, title]) => <option key={slug} value={slug}>{title}</option>)}
          </select>
          <span className="vb-range">
            <input className="input" type="date" name="tol" defaultValue={tol} max={today} aria-label="Dátumtól" />
            <span className="muted">–</span>
            <input className="input" type="date" name="ig" defaultValue={ig} max={today} aria-label="Dátumig" />
          </span>
          <label className="check" style={{ fontSize: 13 }}><input type="checkbox" name="csomag" value="1" defaultChecked={showBundled} /> csomagból kapott modulok is</label>
          <button className="btn sm" type="submit">Szűrés</button>
          {filtered && <Link href={view === 'vevok' ? '/admin/vasarlok?nezet=vevok' : '/admin/vasarlok'} className="vb-reset">Szűrők törlése</Link>}
        </form>

        {view === 'vasarlasok' ? (
          <div className="table-wrap">
            <table className="table vb-table">
              <thead><tr><th>Dátum</th><th>Vevő</th><th>Anyag</th><th>Forrás</th><th className="num">Összeg</th><th>Számla</th><th aria-label="Műveletek" /></tr></thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id}>
                    <td className="vb-date">{formatDate(p.created_at)}</td>
                    <td className="vb-who">
                      <Link href={href({ nezet: 'vevok', q: p.email, forras: undefined, kurzus: undefined })}><b>{p.name || p.email}</b></Link>
                      {p.name && <span className="muted">{p.email}</span>}
                    </td>
                    <td className="vb-course">
                      <Link href={p.href}>{p.course}</Link>
                      {p.fromBundle && <span className="muted">a csomag része: {p.fromBundle}</span>}
                    </td>
                    <td><span className={`vb-src s-${p.source}`}>{SOURCE_LABEL[p.source]}</span></td>
                    <td className="num vb-amt">{p.amount_huf ? formatMoney(p.amount_huf) : <span className="muted">—</span>}</td>
                    <td className="vb-inv">{p.invoice ?? (isPaid(p) ? <Link href="/admin/szamlak" className="vb-warn">nincs számla →</Link> : <span className="muted">—</span>)}</td>
                    <td className="vb-act">
                      {!p.fromBundle && p.kind === 'course' && (
                        <form action={revokeAccess}>
                          <input type="hidden" name="id" value={p.id} />
                          <input type="hidden" name="qs" value={qs} />
                          <ConfirmButton className="vb-revoke" message={`Megvonod ${p.email} hozzáférését ehhez: ${p.course}? (A pénzt ez nem téríti vissza – azt a Stripe-ban kell.)`}>Megvonás</ConfirmButton>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
                {list.length === 0 && <tr><td colSpan={7} className="muted">{all.length ? 'Nincs találat ezekkel a szűrőkkel.' : 'Még nincs vásárlás.'}</td></tr>}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table vb-table">
              <thead><tr><th>Vevő</th><th>Anyagai</th><th className="num">Fizetett</th><th>Utolsó</th></tr></thead>
              <tbody>
                {persons.map((r) => (
                  <tr key={r.user_id}>
                    <td className="vb-who">
                      <b>{r.name || r.email}{members.has(r.user_id) && <span className="vb-member">Tag</span>}</b>
                      {r.name && <span className="muted">{r.email}</span>}
                      <span className="muted">Először: {formatDate(r.first)}</span>
                    </td>
                    <td>
                      <div className="vb-items">
                        {r.items.map((p) => (
                          <span key={p.id} className={`vb-item${isPaid(p) ? ' paid' : ''}`} title={`${SOURCE_LABEL[p.source]} · ${formatDate(p.created_at)}`}>{p.course}</span>
                        ))}
                      </div>
                    </td>
                    <td className="num vb-amt">
                      {r.paid ? formatMoney(r.paid) : <span className="muted">—</span>}
                      {r.paidCount > 1 && <span className="muted">{r.paidCount} vásárlás</span>}
                    </td>
                    <td className="vb-date">
                      {formatDate(r.last)}
                      <Link href={href({ nezet: undefined, q: r.email, forras: undefined, kurzus: undefined })} className="vb-more">tételek →</Link>
                    </td>
                  </tr>
                ))}
                {persons.length === 0 && <tr><td colSpan={4} className="muted">{all.length ? 'Nincs találat ezekkel a szűrőkkel.' : 'Még nincs vásárlás.'}</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>
          {view === 'vevok' ? `${persons.length} vevő` : `${list.length} tétel`}
          {(tol || ig) && ` · ${tol ? tol.replaceAll('-', '. ') + '.' : 'kezdettől'} – ${ig ? ig.replaceAll('-', '. ') + '.' : 'máig'}`}
          {` · fizetős összesen: ${formatMoney(rangeSum)}`}
          {!showBundled && ' · a csomagban kapott modulok rejtve'}
        </p>
      </section>
    </div>
  );
}
