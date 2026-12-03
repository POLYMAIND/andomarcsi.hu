import type { Metadata } from 'next';
import Link from 'next/link';
import { refreshOrders } from '@/app/admin/actions';
import { requireAdmin } from '@/lib/auth';
import { formatMoney } from '@/lib/format';
import { loadOrders, ORDER_KIND_LABEL, type Order, type OrderKind } from '@/lib/orders';

export const metadata: Metadata = { title: 'Rendelések' };

type Props = { searchParams: Promise<Record<string, string | undefined>> };

const DAY = 864e5;
const gap = (g: string) => ({ '--gap': g }) as React.CSSProperties;
const TZ = 'Europe/Budapest';
const bpMonth = (iso: string) => new Date(iso).toLocaleDateString('sv-SE', { timeZone: TZ }).slice(0, 7);
const monthLabel = (ym: string) => new Date(`${ym}-15T12:00:00Z`).toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', timeZone: 'UTC' });
const dateLabel = (iso: string) => new Date(iso).toLocaleDateString('hu-HU', { timeZone: TZ, month: 'short', day: 'numeric' });
const timeLabel = (iso: string) => new Date(iso).toLocaleTimeString('hu-HU', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
const net = (o: Order) => o.amount - o.refunded;

const KINDS: { key: '' | OrderKind; label: string }[] = [
  { key: '', label: 'Mind' },
  { key: 'course', label: 'Kurzus' },
  { key: 'subscription', label: 'Előfizetés' },
  { key: 'mentor', label: 'Mentorprogram' },
  { key: 'kostolo', label: 'Claude-kóstoló' },
  { key: 'workshop', label: 'Workshop' },
];
const bpDay = (d: string | Date) => new Date(d).toLocaleDateString('sv-SE', { timeZone: TZ });
const validDay = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');
const daysAgo = (n: number) => bpDay(new Date(Date.now() - n * DAY));

export default async function OrdersPage({ searchParams }: Props) {
  const sp = await searchParams;
  await requireAdmin();
  const { orders, fetchedAt, error } = await loadOrders();

  const kind = (sp.tipus ?? '') as '' | OrderKind;
  const tol = validDay(sp.tol);
  const ig = validDay(sp.ig);
  const q = (sp.q ?? '').trim().toLowerCase();
  const today = bpDay(new Date());
  const inPeriod = (o: Order) => (!tol || bpDay(o.created) >= tol) && (!ig || bpDay(o.created) <= ig);
  const presets = [
    { label: '30 nap', tol: daysAgo(29) },
    { label: '90 nap', tol: daysAgo(89) },
    { label: 'Ez a hónap', tol: `${today.slice(0, 7)}-01` },
    { label: 'Idén', tol: `${today.slice(0, 4)}-01-01` },
  ];
  const base = orders.filter((o) => inPeriod(o) && (!q || `${o.name} ${o.email} ${o.company} ${o.item}`.toLowerCase().includes(q)));
  const list = base.filter((o) => !kind || o.kind === kind);
  const countBy = (k: string) => base.filter((o) => !k || o.kind === k).length;

  // ── Összesítők (a teljes adatból)
  const thisM = bpMonth(new Date().toISOString());
  const monthOrders = orders.filter((o) => bpMonth(o.created) === thisM);
  const monthRev = monthOrders.reduce((s, o) => s + net(o), 0);
  const last30 = orders.filter((o) => Date.now() - new Date(o.created).getTime() < 30 * DAY);
  const rev30 = last30.reduce((s, o) => s + net(o), 0);
  const avg = orders.length ? Math.round(orders.reduce((s, o) => s + o.amount, 0) / orders.length) : 0;
  const refunded = orders.filter((o) => o.refunded > 0);
  const missingInvoice = orders.filter((o) => !o.invoiceNumber && o.refunded < o.amount).length;

  // Hónapok szerinti csoportok (a lista már dátum szerint csökkenő)
  const groups = list.reduce((m, o) => {
    const k = bpMonth(o.created);
    (m.get(k) ?? m.set(k, []).get(k)!).push(o);
    return m;
  }, new Map<string, Order[]>());

  const href = (over: Record<string, string | undefined>) => {
    const s = new URLSearchParams(Object.entries({ tipus: sp.tipus, tol: tol || undefined, ig: ig || undefined, q: sp.q, ...over }).filter(([, v]) => v) as [string, string][]).toString();
    return `/admin/rendelesek${s ? `?${s}` : ''}`;
  };

  return (
    <div className="page adm">

      <header className="adm-head">
        <div className="stack" style={gap('6px')}>
          <span className="eyebrow">Bevétel</span>
          <h1 className="h2" style={{ margin: 0 }}>Rendelések</h1>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>Minden sikeres fizetés a Stripe-ból: kurzus, előfizetés, mentorprogram, workshopok.</p>
        </div>
        <div className="ord-head-act">
          <form action={refreshOrders} className="ord-refresh">
            {fetchedAt && <span className="muted">Frissítve {timeLabel(fetchedAt)}</span>}
            <button type="submit" className="btn light sm">↻ Frissítés</button>
          </form>
          <a className="btn light sm" href="https://dashboard.stripe.com/payments" target="_blank" rel="noreferrer">Stripe ↗</a>
        </div>
      </header>

      {error && <div className="notice err">A Stripe-ból most nem sikerült betölteni a rendeléseket: {error}</div>}

      <section className="adm-kpis">
        <div className="adm-kpi">
          <span className="label">Bevétel · {monthLabel(thisM).split(' ').pop()}</span>
          <span className="value">{formatMoney(monthRev)}</span>
          <span className="adm-kpi-sub">{monthOrders.length} rendelés ebben a hónapban</span>
        </div>
        <div className="adm-kpi">
          <span className="label">Bevétel · 30 nap</span>
          <span className="value">{formatMoney(rev30)}</span>
          <span className="adm-kpi-sub">{last30.length} rendelés</span>
        </div>
        <div className="adm-kpi">
          <span className="label">Átlagos rendelés</span>
          <span className="value">{formatMoney(avg)}</span>
          <span className="adm-kpi-sub">{orders.length} rendelés összesen</span>
        </div>
        <div className="adm-kpi">
          <span className="label">Figyelni kell</span>
          <span className="value">{missingInvoice}</span>
          <Link href="/admin/szamlak" className="adm-kpi-sub">rendelés számla nélkül{refunded.length ? ` · ${refunded.length} visszatérítve` : ''} →</Link>
        </div>
      </section>

      <section className="card stack" style={gap('16px')}>
        <div className="vb-bar">
          <div className="vb-chips" aria-label="Típus">
            {KINDS.map((k) => (
              <Link key={k.key} href={href({ tipus: k.key || undefined })} className={kind === k.key ? 'on' : ''}>
                {k.label} <span>{countBy(k.key)}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="vb-presets" aria-label="Gyors időszak">
          <span className="muted">Időszak:</span>
          {presets.map((pr) => (
            <Link key={pr.label} href={href({ tol: pr.tol, ig: undefined })} className={tol === pr.tol && !ig ? 'on' : ''}>{pr.label}</Link>
          ))}
          <Link href={href({ tol: undefined, ig: undefined })} className={!tol && !ig ? 'on' : ''}>Mind</Link>
        </div>

        <form className="vb-filters" method="get">
          {sp.tipus && <input type="hidden" name="tipus" value={sp.tipus} />}
          <input className="input" name="q" defaultValue={sp.q ?? ''} placeholder="Keresés névre, e-mailre, cégre vagy tételre" aria-label="Keresés" />
          <span className="vb-range">
            <input className="input" type="date" name="tol" defaultValue={tol} max={today} aria-label="Dátumtól" />
            <span className="muted">–</span>
            <input className="input" type="date" name="ig" defaultValue={ig} max={today} aria-label="Dátumig" />
          </span>
          <button className="btn sm" type="submit">Szűrés</button>
          {(sp.q || sp.tipus || tol || ig) && <Link href="/admin/rendelesek" className="vb-reset">Szűrők törlése</Link>}
        </form>

        <div className="table-wrap">
          <table className="table vb-table ord-table">
            <thead><tr><th>Dátum</th><th>Vevő</th><th>Tétel</th><th className="num">Összeg</th><th>Számla</th><th aria-label="Stripe" /></tr></thead>
            {[...groups.entries()].map(([ym, rows]) => (
              <tbody key={ym}>
                <tr className="ord-month">
                  <td colSpan={3}>{monthLabel(ym)} <span className="muted">· {rows.length} rendelés</span></td>
                  <td className="num">{formatMoney(rows.reduce((s, o) => s + net(o), 0))}</td>
                  <td colSpan={2} />
                </tr>
                {rows.map((o) => (
                  <tr key={o.id} className={o.refunded >= o.amount ? 'ord-refunded' : ''}>
                    <td className="vb-date"><span>{dateLabel(o.created)}</span><span className="muted">{timeLabel(o.created)}</span></td>
                    <td className="vb-who">
                      <b>{o.name || o.email || '—'}</b>
                      {o.company && <span className="muted">{o.company}</span>}
                      {o.name && o.email && <span className="muted">{o.email}</span>}
                    </td>
                    <td className="vb-course">
                      <span className={`ord-kind k-${o.kind}`}>{ORDER_KIND_LABEL[o.kind]}</span>
                      <span>{o.item}</span>
                    </td>
                    <td className="num vb-amt">
                      {o.refunded > 0 ? <s className="muted">{formatMoney(o.amount)}</s> : formatMoney(o.amount)}
                      {o.refunded > 0 && <span className="ord-refund">{o.refunded >= o.amount ? 'visszatérítve' : `−${formatMoney(o.refunded)} visszatérítve`}</span>}
                    </td>
                    <td className="vb-inv">
                      {o.invoiceNumber ? o.invoiceNumber : o.refunded >= o.amount ? <span className="muted">—</span> : (
                        <Link href="/admin/szamlak" className="vb-warn">{o.invoiceStatus === 'failed' ? 'hibás →' : o.invoiceStatus === 'pending' ? 'folyamatban' : 'nincs →'}</Link>
                      )}
                    </td>
                    <td className="vb-act">
                      <a href={o.stripeUrl} target="_blank" rel="noreferrer" className="vb-more">Stripe ↗</a>
                      {o.receiptUrl && <a href={o.receiptUrl} target="_blank" rel="noreferrer" className="vb-more">nyugta ↗</a>}
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
            {list.length === 0 && (
              <tbody><tr><td colSpan={6} className="muted">{error ? 'A rendelések most nem érhetők el.' : orders.length ? 'Nincs találat ezekkel a szűrőkkel.' : 'Még nincs rendelés.'}</td></tr></tbody>
            )}
          </table>
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>
          {(tol || ig) && `${tol ? tol.replaceAll('-', '. ') + '.' : 'kezdettől'} – ${ig ? ig.replaceAll('-', '. ') + '.' : 'máig'} · `}
          {list.length} rendelés · {formatMoney(list.reduce((s, o) => s + net(o), 0))} (visszatérítések nélkül)
        </p>
      </section>
    </div>
  );
}
