import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { formatMoney } from '@/lib/format';
import { loadOrders } from '@/lib/orders';
import { SubmitButton } from '@/components/SubmitButton';
import {
  SALES_LEVELS, TARGET_FIELDS, bpMonth, taxCap, yearTax, emptyTarget, monthActual, monthName, monthsOfYear, pct, targetRevenue,
  type DealLike, type SalesTarget,
} from '@/lib/sales';
import { saveTarget } from './actions';

export const metadata: Metadata = { title: 'Célok' };

type Props = { searchParams: Promise<Record<string, string | undefined>> };
// „Január”, illetve az előző év decemberénél „December 2026”.
const monthLabel = (ym: string, withYear = false) => {
  const n = monthName(ym);
  return `${n.charAt(0).toUpperCase()}${n.slice(1)}${withYear ? ` ${ym.slice(0, 4)}` : ''}`;
};
const gap = (g: string) => ({ '--gap': g }) as React.CSSProperties;

// Havi célok és tények: a cél a sales_targets darabszámaiból × ár, a tény a Stripe-rendelésekből
// és a megnyert vállalati ügyletekből (Vállalati oktatás menü → „Megrendelve”).
export default async function TargetsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const thisYear = Number(bpMonth(new Date()).slice(0, 4));
  const year = /^\d{4}$/.test(sp.ev ?? '') ? Number(sp.ev) : Math.max(thisYear, 2027);

  const [{ data: targetRows, error: targetError }, { data: dealRows }, { orders, error: ordersError }] = await Promise.all([
    supabase.from('sales_targets').select('*').gte('month', `${year - 1}-12-01`).lte('month', `${year}-12-01`).returns<SalesTarget[]>(),
    supabase.from('company_inquiries').select('program, stage, deal_value_huf, won_at').not('won_at', 'is', null).returns<DealLike[]>(),
    loadOrders(),
  ]);

  // Az előző év decembere „bemelegítő” hónapként az év elején látszik (nem számít az éves célba és a kata-keretbe).
  const prelude = `${year - 1}-12`;
  const months = [prelude, ...monthsOfYear(year)];
  const nowYm = bpMonth(new Date());
  const targetOf = new Map((targetRows ?? []).map((t) => [String(t.month).slice(0, 7), t]));
  const rows = months.map((ym) => {
    const target = targetOf.get(ym) ?? emptyTarget(`${ym}-01`);
    const actual = monthActual(ym, orders, dealRows ?? []);
    return { ym, target, goal: targetRevenue(target), actual, past: ym < nowYm, current: ym === nowYm, prelude: ym === prelude };
  });

  const yearRows = rows.filter((r) => !r.prelude);
  const yearGoal = yearRows.reduce((s, r) => s + r.goal, 0);
  const yearActual = yearRows.reduce((s, r) => s + r.actual.revenue, 0);
  const elapsed = yearRows.filter((r) => r.past || r.current);
  const goalSoFar = elapsed.reduce((s, r) => s + r.goal, 0);
  const actualSoFar = elapsed.reduce((s, r) => s + r.actual.revenue, 0);
  const closed = yearRows.filter((r) => r.past);
  const avgClosed = closed.length ? Math.round(closed.reduce((s, r) => s + r.actual.revenue, 0) / closed.length) : null;
  const tax = taxCap(year);
  const capLeft = tax.cap - yearActual;
  const taxPlan = yearTax(tax, Math.max(yearGoal, yearActual));
  const cur = rows.find((r) => r.current);
  const maxBar = Math.max(SALES_LEVELS.needed, ...rows.map((r) => Math.max(r.goal, r.actual.revenue)), 1);

  return (
    <div className="page adm">
      <header className="adm-head">
        <div className="stack" style={gap('6px')}>
          <span className="eyebrow">Bevétel</span>
          <h1 className="h2" style={{ margin: 0 }}>Célok {year}</h1>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            Havi célszámok termékenként, és amit ebből a rendelések és a megnyert vállalati ügyletek alapján már elértél.
          </p>
        </div>
        <div className="vb-tabs" role="tablist" aria-label="Év">
          {[year - 1, year, year + 1].map((y) => (
            <Link key={y} href={`/admin/celok?ev=${y}`} className={y === year ? 'on' : ''}>{y}</Link>
          ))}
        </div>
      </header>

      {sp.ok && <div className="notice ok">Elmentve: {monthLabel(sp.ok, !sp.ok.startsWith(String(year)))}.</div>}
      {sp.hiba && <div className="notice err">Nem sikerült menteni. Próbáld újra.</div>}
      {targetError && <div className="notice err">A célok táblája nem olvasható ({targetError.message}). Lefutott a 20261202210000-ás migráció?</div>}
      {ordersError && <div className="notice err">A Stripe-rendelések most nem tölthetők be, ezért a tények hiányosak: {ordersError}</div>}

      <section className="adm-kpis">
        <div className="adm-kpi">
          <span className="label">{cur ? `${monthLabel(cur.ym, cur.prelude)} · tény / cél` : 'Éves cél'}</span>
          <span className="value">{cur ? formatMoney(cur.actual.revenue) : formatMoney(yearGoal)}</span>
          <span className="adm-kpi-sub">{cur ? `Cél: ${formatMoney(cur.goal)} · ${pct(cur.actual.revenue, cur.goal) ?? '–'}%` : `${yearRows.length} hónap összesen${rows[0].goal ? ` · + ${monthLabel(prelude)}: ${formatMoney(rows[0].goal)}` : ''}`}</span>
        </div>
        <div className="adm-kpi">
          <span className="label">Eddig az évben</span>
          <span className="value">{formatMoney(actualSoFar)}</span>
          <span className="adm-kpi-sub">Az eddigi hónapok célja: {formatMoney(goalSoFar)}{goalSoFar ? ` · ${pct(actualSoFar, goalSoFar)}%` : ''}</span>
        </div>
        <div className="adm-kpi">
          <span className="label">Lezárt hónapok átlaga</span>
          <span className="value">{avgClosed === null ? '–' : formatMoney(avgClosed)}</span>
          <span className="adm-kpi-sub">Szükséges: {formatMoney(SALES_LEVELS.needed)} · túlélő szint: {formatMoney(SALES_LEVELS.survival)}</span>
        </div>
        {tax.monthly > 0 ? (
          <div className="adm-kpi">
            <span className="label">Adóvonzat · {tax.label.toLowerCase()} {year}</span>
            <span className="value">{formatMoney(taxPlan.total)}</span>
            <span className="adm-kpi-sub">
              Az éves célra: tételes adó 12 × {formatMoney(tax.monthly)}
              {taxPlan.over > 0 ? ` + ${Math.round(tax.overRate * 100)}% különadó a ${tax.cap / 1_000_000} millió feletti ${formatMoney(taxPlan.over)} után = ${formatMoney(taxPlan.extra)}` : ''}
              {' · '}keretből hátravan: {formatMoney(Math.max(0, capLeft))}{capLeft < 0 ? ' (túllépve!)' : ''}
            </span>
          </div>
        ) : (
          <div className="adm-kpi">
            <span className="label">{tax.label}-keretből hátravan</span>
            <span className="value">{formatMoney(Math.max(0, capLeft))}</span>
            <span className="adm-kpi-sub">{capLeft < 0 ? `Túllépted a ${tax.cap / 1_000_000} milliós ${tax.label}-keretet – szólj a könyvelőnek!` : `A ${formatMoney(tax.cap)} éves ${tax.label}-keretből · éves cél: ${formatMoney(yearGoal)}`}</span>
          </div>
        )}
      </section>

      <section className="card stack" style={gap('14px')}>
        <div className="row between">
          <h2 className="h3" style={{ margin: 0 }}>Hónapról hónapra</h2>
          <span className="muted adm-small">Sötét sáv: tény · világos: cél · vonal: szükséges szint ({formatMoney(SALES_LEVELS.needed)})</span>
        </div>
        <ul className="adm-bars">
          {rows.map((r) => (
            <li key={r.ym}>
              <a href={`#h-${r.ym}`} className="adm-bar-top">
                <span className="adm-bar-name" style={{ fontWeight: r.current ? 700 : 400 }}>{monthLabel(r.ym, r.prelude)}{r.prelude && <span className="muted adm-small"> · bemelegítés</span>}</span>
                <span className="adm-bar-val">
                  {r.past || r.current ? formatMoney(r.actual.revenue) : '–'} <span className="muted">/ {formatMoney(r.goal)}{(r.past || r.current) && r.goal ? ` · ${pct(r.actual.revenue, r.goal)}%` : ''}</span>
                </span>
              </a>
              <div className="adm-bar cel-bar" role="img" aria-label={`${monthName(r.ym)}: tény ${formatMoney(r.actual.revenue)}, cél ${formatMoney(r.goal)}`}>
                <i className="cel-goal" style={{ width: `${(r.goal / maxBar) * 100}%` }} />
                <i className="cel-actual" style={{ width: `${(r.actual.revenue / maxBar) * 100}%` }} />
                <b className="cel-need" style={{ left: `${(SALES_LEVELS.needed / maxBar) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="stack" style={gap('14px')}>
        <h2 className="h3" style={{ margin: '0 8px' }}>Célszámok termékenként</h2>
        <p className="muted" style={{ margin: '0 8px', fontSize: 14 }}>
          Írd át a darabszámokat, és mentsd a hónapot. A tény a Stripe-ból jön (kurzus, előfizetés, mentorprogram, workshop); a vállalati oktatás akkor számít, ha a Vállalati oktatás menüben „Megrendelve” állapotba teszed.
        </p>
        {rows.map((r) => (
          <form key={r.ym} action={saveTarget} id={`h-${r.ym}`} className={`card stack cel-month${r.current ? ' on' : ''}`} style={gap('12px')}>
            <input type="hidden" name="month" value={r.ym} />
            <input type="hidden" name="ev" value={year} />
            <div className="row between">
              <h3 className="h3" style={{ margin: 0 }}>
                {monthLabel(r.ym, r.prelude)} <span className="muted adm-small">· cél {formatMoney(r.goal)}{r.past || r.current ? ` · tény ${formatMoney(r.actual.revenue)}` : ''}</span>
              </h3>
              <SubmitButton className="btn light sm">Mentés</SubmitButton>
            </div>
            <div className="table-wrap">
              <table className="table cel-table">
                <thead><tr><th>Termék</th><th className="num">Ár</th><th className="num">Cél</th><th className="num">Tény</th><th className="num">Cél bevétel</th><th className="num">Tény bevétel</th></tr></thead>
                <tbody>
                  {TARGET_FIELDS.map((f) => {
                    const t = r.target[f.key] ?? 0;
                    const a = r.actual.counts[f.key];
                    return (
                      <tr key={f.key}>
                        <td>{f.label}</td>
                        <td className="num mono">{formatMoney(f.price)}</td>
                        <td className="num">
                          <input className="input cel-input" type="number" min={0} max={100000} name={f.key} defaultValue={t} aria-label={`${f.label} – cél (${f.unit})`} />
                        </td>
                        <td className={`num${r.past || r.current ? (a >= t && t > 0 ? ' cel-ok' : a < t ? ' cel-low' : '') : ''}`}>{r.past || r.current ? `${a} ${f.unit}` : '–'}</td>
                        <td className="num mono">{formatMoney(t * f.price)}</td>
                        <td className="num mono">{r.past || r.current ? formatMoney(r.actual.byKey[f.key]) : '–'}</td>
                      </tr>
                    );
                  })}
                  {r.actual.other > 0 && (
                    <tr><td>Egyéb fizetés</td><td /><td /><td /><td /><td className="num mono">{formatMoney(r.actual.other)}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="muted" style={{ margin: 0, fontSize: 12.5 }}>
              {r.prelude && <>Bemelegítő hónap: ugyanúgy mérjük, de nem számít bele a {year}-es éves célba és a {tax.label}-keretbe ({r.ym.slice(0, 4)}-ban még {taxCap(year - 1).label}). </>}
              Az előfizetésnél a cél az aktív tagok száma; a tény az adott hónapban beérkezett havidíjak száma. Az ár a cél bevétel számításához kell, a tény a valós fizetett összeg.
            </p>
          </form>
        ))}
      </section>
    </div>
  );
}
