import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { formatDate, formatMoney } from '@/lib/format';
import { ConfirmButton } from '@/components/ConfirmButton';
import { SubmitButton } from '@/components/SubmitButton';
import { COMPANY_PROGRAMS, programLabel } from '@/lib/ceges';
import { WORKSHOP_CODE_PROGRAMS_IN, WORKSHOP_DB_PREFIX } from '@/lib/workshops';
import { LEAD_SOURCES, LOST_REASONS, OPEN_STAGES, STAGES, bpMonth, dealValue, isOpen, isWon, stageLabel } from '@/lib/sales';
import { addDeal, deleteEntry, updateDeal } from './actions';

export const metadata: Metadata = { title: 'Vállalati oktatás – sales' };

type Props = { searchParams: Promise<Record<string, string | undefined>> };
type Row = {
  id: string; program: string; name: string; company: string; email: string; team_size: string; message: string;
  created_at: string; stage: string; source: string; next_step: string; next_step_at: string | null;
  deal_value_huf: number | null; lost_reason: string; notes: string; won_at: string | null;
};
const gap = (g: string) => ({ '--gap': g }) as React.CSSProperties;
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Budapest' });

// Vállalati érdeklődők sales folyamata: új → hívás → ajánlat → utánkövetés → megrendelve → megtartva (vagy elveszett).
export default async function CompanySalesPage({ searchParams }: Props) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from('company_inquiries')
    .select('id, program, name, company, email, team_size, message, created_at, stage, source, next_step, next_step_at, deal_value_huf, lost_reason, notes, won_at')
    .not('program', 'in', WORKSHOP_CODE_PROGRAMS_IN)
    .not('program', 'like', `${WORKSHOP_DB_PREFIX}%`)
    .order('created_at', { ascending: false })
    .returns<Row[]>();
  const all = data ?? [];
  const filter = sp.szakasz ?? 'nyitott';
  const list = all.filter((r) => (filter === 'nyitott' ? isOpen(r.stage) : filter === 'mind' ? true : r.stage === filter));
  const t = today();
  const open = all.filter((r) => isOpen(r.stage));
  const due = open.filter((r) => r.next_step_at && r.next_step_at <= t);
  const noNext = open.filter((r) => !r.next_step_at);
  const thisMonth = bpMonth(new Date());
  const wonThisMonth = all.filter((r) => isWon(r.stage) && r.won_at && bpMonth(r.won_at) === thisMonth);
  const pipelineValue = open.filter((r) => ['offer_sent', 'follow_up'].includes(r.stage)).reduce((s, r) => s + dealValue(r), 0);
  const decided = all.filter((r) => isWon(r.stage) || r.stage === 'lost');
  const winRate = decided.length ? Math.round((decided.filter((r) => isWon(r.stage)).length / decided.length) * 100) : null;
  const lostBy = all.filter((r) => r.stage === 'lost').reduce((m, r) => m.set(r.lost_reason || 'Nincs megadva', (m.get(r.lost_reason || 'Nincs megadva') ?? 0) + 1), new Map<string, number>());
  const count = (s: string) => all.filter((r) => r.stage === s).length;

  return (
    <div className="page adm">
      <header className="adm-head">
        <div className="stack" style={gap('6px')}>
          <span className="eyebrow">Érdeklődők</span>
          <h1 className="h2" style={{ margin: 0 }}>Vállalati oktatás – sales</h1>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            A /vallalati-oktatas oldal jelentkezői és a kézzel felvett érdeklődők. Minden nyitott érdeklődőnél legyen következő lépés dátummal. (A Claude-kóstoló jelentkezői a Workshop menüben vannak.)
          </p>
        </div>
        <div className="ord-head-act">
          <a className="btn light sm" href="#uj">+ Új érdeklődő</a>
          <Link className="btn light sm" href="/admin/celok">Célok →</Link>
        </div>
      </header>

      {error && <div className="notice err">Az érdeklődők nem olvashatók ({error.message}). Lefutott a 20261202210000-ás migráció?</div>}
      {sp.ok === '1' && <div className="notice ok">Elmentve.</div>}
      {sp.ok === 'uj' && <div className="notice ok">Új érdeklődő felvéve.</div>}
      {sp.hiba && <div className="notice err">{sp.hiba === 'uj' ? 'Az új érdeklődőhöz név, program és (ha megadod) érvényes e-mail kell.' : 'Nem sikerült menteni.'}</div>}

      {(due.length > 0 || noNext.length > 0) && (
        <div className="adm-todos">
          <span className="adm-todos-title">Teendő</span>
          {due.map((r) => <a key={r.id} className="adm-todo" href={`#d-${r.id}`}><b>{r.next_step_at && r.next_step_at < t ? 'Lejárt' : 'Ma'}:</b> {r.company || r.name} – {r.next_step || stageLabel(r.stage)}</a>)}
          {noNext.length > 0 && <span className="adm-todo"><b>{noNext.length}</b> nyitott érdeklődőnél nincs következő lépés</span>}
        </div>
      )}

      <section className="adm-kpis">
        <div className="adm-kpi"><span className="label">Nyitott érdeklődő</span><span className="value">{open.length}</span><span className="adm-kpi-sub">{count('new')} új · {count('offer_sent') + count('follow_up')} ajánlatnál</span></div>
        <div className="adm-kpi"><span className="label">Kint lévő ajánlatok</span><span className="value">{formatMoney(pipelineValue)}</span><span className="adm-kpi-sub">Kiküldött ajánlat és utánkövetés értéke</span></div>
        <div className="adm-kpi"><span className="label">Megrendelés ebben a hónapban</span><span className="value">{wonThisMonth.length}</span><span className="adm-kpi-sub">{formatMoney(wonThisMonth.reduce((s, r) => s + dealValue(r), 0))} · cél: havi 1 vállalati oktatás</span></div>
        <div className="adm-kpi"><span className="label">Nyerési arány</span><span className="value">{winRate === null ? '–' : `${winRate}%`}</span><span className="adm-kpi-sub">{decided.length ? `${decided.length} lezárt ügyletből` : 'Még nincs lezárt ügylet'}{lostBy.size ? ` · elveszett: ${[...lostBy].map(([k, n]) => `${k} ${n}`).join(', ')}` : ''}</span></div>
      </section>

      <div className="vb-chips" style={{ padding: '0 8px' }}>
        <Link href="/admin/ceges" className={filter === 'nyitott' ? 'on' : ''}>Nyitott <span>{open.length}</span></Link>
        {STAGES.map((s) => <Link key={s.id} href={`/admin/ceges?szakasz=${s.id}`} className={filter === s.id ? 'on' : ''}>{s.label} <span>{count(s.id)}</span></Link>)}
        <Link href="/admin/ceges?szakasz=mind" className={filter === 'mind' ? 'on' : ''}>Mind <span>{all.length}</span></Link>
      </div>

      <section className="stack" style={gap('12px')}>
        {list.length === 0 && <div className="card"><p className="muted" style={{ margin: 0 }}>Ebben a szakaszban nincs érdeklődő.</p></div>}
        {list.map((r) => (
          <form key={r.id} id={`d-${r.id}`} action={updateDeal} className={`card stack deal s-${r.stage}`} style={gap('12px')}>
            <input type="hidden" name="id" value={r.id} />
            <div className="row between" style={{ alignItems: 'flex-start' }}>
              <div className="vb-who">
                <b>{r.company || r.name}</b>
                <span className="muted">
                  {r.company ? `${r.name} · ` : ''}{r.email ? <a href={`mailto:${r.email}?subject=${encodeURIComponent('Vállalati Claude-oktatás')}`}>{r.email}</a> : 'nincs e-mail'}
                  {r.team_size ? ` · ${r.team_size}` : ''} · {formatDate(r.created_at)}
                </span>
              </div>
              <div className="row" style={gap('6px')}>
                <span className="pill">{programLabel(r.program).split(' – ')[0] || '—'}</span>
                <span className={`pill deal-st ${isWon(r.stage) ? 'ok' : r.stage === 'lost' ? 'err' : r.stage === 'new' ? 'warn' : ''}`}>{stageLabel(r.stage)}</span>
              </div>
            </div>
            {r.message && <p className="muted deal-msg">{r.message}</p>}
            <div className="deal-grid">
              <label>Szakasz
                <select className="select" name="stage" defaultValue={r.stage}>{STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
              </label>
              <label>Honnan jött
                <select className="select" name="source" defaultValue={r.source}><option value="">—</option>{LEAD_SOURCES.map((s) => <option key={s}>{s}</option>)}</select>
              </label>
              <label>Következő lépés
                <input className="input" name="next_step" defaultValue={r.next_step} placeholder="pl. ajánlat utánkövetése" maxLength={200} />
              </label>
              <label>Mikor
                <input className="input" type="date" name="next_step_at" defaultValue={r.next_step_at ?? ''} />
              </label>
              <label>Ügylet értéke (Ft)
                <input className="input" inputMode="numeric" name="deal_value_huf" defaultValue={r.deal_value_huf ?? ''} placeholder={String(dealValue({ program: r.program, deal_value_huf: null }) || '')} />
              </label>
              <label>Ha elveszett, miért
                <select className="select" name="lost_reason" defaultValue={r.lost_reason}><option value="">—</option>{LOST_REASONS.map((s) => <option key={s}>{s}</option>)}</select>
              </label>
            </div>
            <label className="deal-notes">Jegyzet
              <textarea className="textarea" name="notes" defaultValue={r.notes} rows={2} maxLength={3000} placeholder="Létszám, mire használnák, ki dönt, mit ígértél…" />
            </label>
            <div className="row between">
              <span className="muted adm-small">{isWon(r.stage) && r.won_at ? `Megrendelve: ${formatDate(r.won_at)} · ${formatMoney(dealValue(r))}` : OPEN_STAGES.includes(r.stage as never) && r.next_step_at ? `Következő: ${r.next_step_at.replaceAll('-', '. ')}.` : ''}</span>
              <div className="row" style={gap('10px')}>
                <ConfirmButton className="vb-revoke" formAction={deleteEntry} message={`Biztosan törlöd ${r.name} érdeklődését? Nem vonható vissza.`}>Törlés</ConfirmButton>
                <SubmitButton className="btn sm">Mentés</SubmitButton>
              </div>
            </div>
          </form>
        ))}
      </section>

      <form id="uj" action={addDeal} className="card stack" style={gap('12px')}>
        <h2 className="h3" style={{ margin: 0 }}>Új érdeklődő felvétele</h2>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>Telefonon, ajánlással vagy LinkedInen érkezett érdeklődőhöz. A weboldalon jelentkezők maguktól bekerülnek.</p>
        <div className="deal-grid">
          <label>Név *<input className="input" name="name" required maxLength={120} /></label>
          <label>Cég<input className="input" name="company" maxLength={160} /></label>
          <label>E-mail<input className="input" type="email" name="email" maxLength={200} /></label>
          <label>Program *
            <select className="select" name="program" defaultValue="workshop">{COMPANY_PROGRAMS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
          </label>
          <label>Honnan jött
            <select className="select" name="source" defaultValue="Ajánlás">{LEAD_SOURCES.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
        </div>
        <label className="deal-notes">Megjegyzés<textarea className="textarea" name="message" rows={2} maxLength={3000} /></label>
        <div><SubmitButton className="btn sm">Felveszem</SubmitButton></div>
      </form>
    </div>
  );
}
