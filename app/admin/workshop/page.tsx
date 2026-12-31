import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { formatMoney } from '@/lib/format';
import { SeatBar } from '@/components/SeatBar';
import { isSeated, parseKostoloEntry } from '@/lib/kostolo';
import { loadWorkshops, seatTone, workshopPrice, type Workshop } from '@/lib/workshops';

export const metadata: Metadata = { title: 'Workshopok' };

type Row = { program: string; email: string; message: string; handled_at: string | null };

const gap = (g: string) => ({ '--gap': g }) as React.CSSProperties;
const DAY = 864e5;

export default async function WorkshopsPage() {
  const { supabase } = await requireAdmin();
  const WORKSHOPS = await loadWorkshops({ drafts: true });
  const { data } = await supabase.from('company_inquiries').select('program, email, message, handled_at').in('program', WORKSHOPS.map((w) => w.program)).returns<Row[]>();
  const now = Date.now();

  const stats = (w: Workshop) => {
    const rows = (data ?? []).filter((r) => r.program === w.program).map((r) => ({ email: r.email, ...parseKostoloEntry(r.message, r.handled_at) }));
    const seated = rows.filter((r) => isSeated(r.status));
    const seatedEmails = new Set(seated.filter((r) => r.status !== 'gift').map((r) => r.email));
    const daysLeft = Math.ceil((Date.parse(w.startsAt) - now) / DAY);
    return {
      seated: seated.length,
      revenue: seated.reduce((s, r) => s + (r.amount ?? 0), 0),
      waitlist: rows.filter((r) => r.status === 'waitlist').length,
      unpaid: rows.filter((r) => (r.status === 'unpaid' || r.status === 'released') && !seatedEmails.has(r.email)).length,
      past: Date.parse(w.endsAt) < now,
      daysLeft,
    };
  };

  const list = WORKSHOPS.map((w) => ({ w, s: stats(w) }));
  const upcoming = list.filter((x) => !x.s.past).sort((a, b) => a.w.startsAt.localeCompare(b.w.startsAt));
  const past = list.filter((x) => x.s.past).sort((a, b) => b.w.startsAt.localeCompare(a.w.startsAt));

  const card = ({ w, s }: (typeof list)[number]) => {
    const price = workshopPrice(w);
    const full = s.seated >= w.seats;
    const tone = seatTone(s.seated, w);
    return (
      <Link key={w.slug} href={`/admin/workshop/${w.slug}`} className={`ws-card${s.past ? ' past' : ''}`}>
        <div className="ws-card-top">
          <span className="ws-chips">
            <span className={`ws-when${s.past ? ' past' : full ? ' full' : ''}`}>
              {s.past ? 'Lezajlott' : s.daysLeft <= 0 ? 'Ma' : `${s.daysLeft} nap múlva`}{!s.past && full ? ' · megtelt' : ''}
            </span>
            {!w.published && <span className="ws-when draft">Vázlat · nem látható</span>}
          </span>
          <span className="ws-card-go">Megnyitás →</span>
        </div>
        <h2 className="h3" style={{ margin: 0 }}>{w.name}</h2>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>{w.dateLabel} · {w.timeLabel}<br />{w.venue}</p>
        <div className={`ws-card-seats t-${tone}`}>
          <span><b>{s.seated}</b> / {w.seats} hely foglalt · <span className="ws-go">{tone === 'go' ? 'Indul' : `Még ${w.minSeats - s.seated} fő kell az induláshoz`}</span></span>
          <SeatBar seats={w.seats} seated={s.seated} min={w.minSeats} />
        </div>
        <dl className="ws-card-nums">
          <div><dt>Bevétel</dt><dd>{formatMoney(s.revenue)}</dd></div>
          <div><dt>Várólista</dt><dd>{s.waitlist}</dd></div>
          <div><dt>Nem fizetett</dt><dd className={s.unpaid ? 'warn' : ''}>{s.unpaid}</dd></div>
        </dl>
        {!s.past && <span className="muted ws-card-price">Jelenlegi ár: {price.label}{price.early ? ` · early bird ${w.earlyUntilLabel}` : ''}</span>}
      </Link>
    );
  };

  return (
    <div className="page adm">
      <header className="adm-head">
        <div className="stack" style={gap('6px')}>
          <span className="eyebrow">Érdeklődők</span>
          <h1 className="h2" style={{ margin: 0 }}>Workshopok</h1>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>Élő, helyszíni alkalmak. Kattints egy workshopra a résztvevőkért, a várólistáért és az étkezési igényekért.</p>
        </div>
        <Link href="/admin/workshop/uj" className="btn sm">+ Új workshop</Link>
      </header>

      <section className="stack" style={gap('12px')}>
        <h2 className="adm-side-label ws-sec">Meghirdetett · {upcoming.length}</h2>
        {upcoming.length ? <div className="ws-cards">{upcoming.map(card)}</div> : <p className="muted" style={{ margin: 0 }}>Most nincs meghirdetett workshop.</p>}
      </section>

      {past.length > 0 && (
        <section className="stack" style={gap('12px')}>
          <h2 className="adm-side-label ws-sec">Korábbi workshopok · {past.length}</h2>
          <div className="ws-cards">{past.map(card)}</div>
        </section>
      )}
    </div>
  );
}
