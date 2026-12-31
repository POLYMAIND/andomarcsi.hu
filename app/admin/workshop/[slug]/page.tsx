import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { formatDate, formatMoney } from '@/lib/format';
import { ConfirmButton } from '@/components/ConfirmButton';
import { isSeated, parseKostoloEntry, type KostoloEntry, type KostoloStatus } from '@/lib/kostolo';
import { SeatBar } from '@/components/SeatBar';
import { loadWorkshop, seatTone, workshopPrice } from '@/lib/workshops';
import { deleteEntry, toggleSeat } from '../actions';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ mentve?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const w = await loadWorkshop({ slug: (await params).slug }, { drafts: true });
  return { title: w ? `Workshop · ${w.name}` : 'Workshop' };
}

type Row = { id: string; name: string; company: string; email: string; message: string; created_at: string; handled_at: string | null };
type Entry = Row & KostoloEntry;

const gap = (g: string) => ({ '--gap': g }) as React.CSSProperties;
const STATUS: Record<KostoloStatus, string> = {
  paid: 'Fizetve',
  confirmed: 'Kézzel visszaigazolva',
  gift: 'Ajándékhely',
  waitlist: 'Várólista',
  unpaid: 'Nem fizetett',
  released: 'Fizetett, hely visszavonva',
  gift_released: 'Ajándékhely, visszavonva',
};

export default async function WorkshopDetailPage({ params, searchParams }: Props) {
  const [{ slug }, { mentve }] = await Promise.all([params, searchParams]);
  const { supabase } = await requireAdmin();
  const w = await loadWorkshop({ slug }, { drafts: true });
  if (!w) notFound();
  const isKostolo = w.source === 'code';
  const { data } = await supabase
    .from('company_inquiries')
    .select('id, name, company, email, message, created_at, handled_at')
    .eq('program', w.program)
    .order('created_at', { ascending: true })
    .returns<Row[]>();
  const all: Entry[] = (data ?? []).map((r) => ({ ...r, ...parseKostoloEntry(r.message, r.handled_at) }));

  const seated = all.filter((e) => isSeated(e.status));
  const waitlist = all.filter((e) => e.status === 'waitlist');
  const giftsReleased = all.filter((e) => e.status === 'gift_released');
  // Aki fizetésre indult, de nem fizetett. Ha közben mégis megvette (ugyanazzal az e-maillel van foglalt helye), nem kell rá írni.
  const seatedEmails = new Set(seated.filter((e) => e.status !== 'gift').map((e) => e.email));
  const unpaid = all.filter((e) => (e.status === 'unpaid' || e.status === 'released') && !seatedEmails.has(e.email)).reverse();
  const free = Math.max(0, w.seats - seated.length);
  const revenue = seated.reduce((s, e) => s + (e.amount ?? 0), 0);
  const price = workshopPrice(w);
  const diets = seated.filter((e) => e.diet);
  const daysLeft = Math.ceil((Date.parse(w.startsAt) - Date.now()) / 864e5);
  const bcc = (list: Entry[]) => `mailto:?bcc=${encodeURIComponent([...new Set(list.map((e) => e.email).filter(Boolean))].join(','))}&subject=${encodeURIComponent(w.name)}`;

  const table = (rows: Entry[], opts: { seat: 'give' | 'take'; showTask?: boolean }) => (
    <div className="table-wrap">
      <table className="table vb-table ws-table">
        <thead>
          <tr><th>Jelentkező</th><th>Elérhetőség</th><th>{isKostolo ? 'Claude-fiók · étkezés' : 'Étkezés'}</th>{opts.showTask && <th>{isKostolo ? 'Heti nyűg' : 'Megjegyzés'}</th>}<th>Állapot</th><th aria-label="Műveletek" /></tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id}>
              <td className="vb-who"><b>{e.name}</b>{e.company && <span className="muted">{e.company}</span>}<span className="muted">{formatDate(e.created_at)}</span></td>
              <td className="vb-who">
                {e.email ? <a href={`mailto:${e.email}?subject=${encodeURIComponent(w.name)}`}>{e.email}</a> : <span className="muted">—</span>}
                {e.phone && <a href={`tel:${e.phone}`} className="muted">{e.phone}</a>}
              </td>
              <td className="vb-who">{isKostolo && <span>{e.account || '—'}</span>}{e.diet ? <span className="ws-diet">🍽 {e.diet}</span> : !isKostolo && <span className="muted">—</span>}</td>
              {opts.showTask && <td className="ws-task">{e.task || <span className="muted">—</span>}</td>}
              <td><span className={`ws-st s-${e.status}`}>{STATUS[e.status]}</span>{e.amount ? <span className="ws-amt">{formatMoney(e.amount)}</span> : null}</td>
              <td className="ws-act">
                {(isSeated(e.status) || e.status === 'gift_released') && <Link className="btn light sm" href={`/admin/workshop/${w.slug}/resztvevo/${e.id}`}>Szerkesztés</Link>}
                <form action={toggleSeat}>
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="program" value={w.program} />
                  <input type="hidden" name="taken" value={opts.seat === 'take' ? '1' : '0'} />
                  {opts.seat === 'take' ? (
                    <ConfirmButton className="vb-revoke" message={`Visszavonod ${e.name} helyét? A hely felszabadul (a pénzt ez nem téríti vissza).`}>Hely visszavonása</ConfirmButton>
                  ) : (
                    <button type="submit" className="btn light sm" disabled={free === 0} title={free === 0 ? 'Nincs szabad hely' : 'Fizetés nélkül foglalt helyet kap (pl. átutalás után)'}>Helyet adok</button>
                  )}
                </form>
                <form action={deleteEntry}>
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="program" value={w.program} />
                  <ConfirmButton className="vb-revoke" message={`Biztosan törlöd ${e.name} jelentkezését? Nem vonható vissza.`}>Törlés</ConfirmButton>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="page adm">
      <header className="adm-head">
        <div className="stack" style={gap('6px')}>
          <Link href="/admin/workshop" className="eyebrow ws-back">← Workshopok</Link>
          <h1 className="h2" style={{ margin: 0 }}>{w.name}</h1>
          {!w.published && <span className="ws-when draft" style={{ alignSelf: 'flex-start' }}>Vázlat · a nyilvános oldal még nem látható</span>}
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            {w.dateLabel} · {w.timeLabel} · {w.venue}{daysLeft > 0 ? ` · még ${daysLeft} nap` : daysLeft === 0 ? ' · ma' : ' · lezajlott'}
          </p>
        </div>
        <div className="ord-head-act">
          {seated.length > 0 && <a className="btn light sm" href={bcc(seated)}>E-mail a résztvevőknek</a>}
          {w.source === 'db' && <Link className="btn light sm" href={`/admin/workshop/${w.slug}/szerkesztes`}>Szerkesztés</Link>}
          <a className="btn light sm" href={w.path} target="_blank" rel="noreferrer">{w.published ? 'Oldal ↗' : 'Előnézet ↗'}</a>
        </div>
      </header>

      {mentve === 'ajandek' && <div className="notice ok">Az ajándékhely bekerült, a szabad helyek száma eggyel csökkent. Levelet nem küldtem ki.</div>}
      {mentve === 'resztvevo' && <div className="notice ok">A résztvevő adatai elmentve.</div>}
      {mentve === '1' && <div className="notice ok">Elmentve.{w.published ? ` A nyilvános oldal: andormarcsi.hu${w.path}` : ' A workshop még vázlat: pipáld be a „Megjelenik az oldalon” mezőt, ha élesíteni szeretnéd.'}</div>}

      <section className="adm-kpis">
        <div className="adm-kpi">
          <span className="label">Foglalt hely</span>
          <span className="value">{seated.length} / {w.seats}</span>
          <SeatBar seats={w.seats} seated={seated.length} min={w.minSeats} />
          <span className={`ws-go t-${seatTone(seated.length, w)}`}>{seated.length >= w.minSeats ? `Indul (${w.minSeats} főtől)` : `Még ${w.minSeats - seated.length} fő kell az induláshoz`}</span>
          <span className="adm-kpi-sub">{free ? `${free} szabad hely` : 'Megtelt – az új jelentkezők várólistára kerülnek'}</span>
        </div>
        <div className="adm-kpi">
          <span className="label">Bevétel</span>
          <span className="value">{formatMoney(revenue)}</span>
          <span className="adm-kpi-sub">Most: {price.label}{price.early ? ` (early bird ${w.earlyUntilLabel}, utána ${price.fullLabel})` : ''}</span>
        </div>
        <div className="adm-kpi">
          <span className="label">Várólista</span>
          <span className="value">{waitlist.length}</span>
          <span className="adm-kpi-sub">{waitlist.length ? 'Ha felszabadul hely, nekik szólj először' : 'Még senki'}</span>
        </div>
        <div className="adm-kpi">
          <span className="label">Nem fizetett</span>
          <span className="value">{unpaid.length}</span>
          <span className="adm-kpi-sub">{unpaid.length ? 'Elkezdte, de nem fizetett – érdemes rájuk írni' : 'Senki nem akadt el a fizetésnél'}</span>
        </div>
      </section>

      <section className="card stack" style={gap('14px')}>
        <div className="row between">
          <h2 className="h3" style={{ margin: 0 }}>Résztvevők <span className="muted adm-small">· {seated.length} fő</span></h2>
          {free > 0 && <Link className="btn sm" href={`/admin/workshop/${w.slug}/resztvevo/uj`}>+ Ajándékhely</Link>}
        </div>
        {seated.length ? table(seated, { seat: 'take', showTask: true }) : <p className="muted" style={{ margin: 0 }}>Még nincs befizetett hely.</p>}
        {diets.length > 0 && (
          <div className="ws-diets">
            <b>Étkezési igények a helyszínnek ({diets.length}):</b>
            <ul>{diets.map((e) => <li key={e.id}>{e.name}: {e.diet}</li>)}</ul>
          </div>
        )}
      </section>

      {giftsReleased.length > 0 && (
        <section className="card stack" style={gap('14px')}>
          <h2 className="h3" style={{ margin: 0 }}>Visszavont ajándékhelyek <span className="muted adm-small">· most nem foglalnak helyet</span></h2>
          {table(giftsReleased, { seat: 'give' })}
        </section>
      )}

      {waitlist.length > 0 && (
        <section className="card stack" style={gap('14px')}>
          <div className="row between">
            <h2 className="h3" style={{ margin: 0 }}>Várólista <span className="muted adm-small">· jelentkezési sorrendben</span></h2>
            <a className="adm-more" href={bcc(waitlist)}>E-mail mindegyiküknek →</a>
          </div>
          {table(waitlist, { seat: 'give' })}
        </section>
      )}

      {unpaid.length > 0 && (
        <section className="card stack" style={gap('14px')}>
          <div className="row between">
            <h2 className="h3" style={{ margin: 0 }}>Nem fizetett <span className="muted adm-small">· a fizetési oldalig eljutott, de nem fizetett</span></h2>
            <a className="adm-more" href={bcc(unpaid)}>E-mail mindegyiküknek →</a>
          </div>
          {table(unpaid, { seat: 'give' })}
        </section>
      )}
    </div>
  );
}
