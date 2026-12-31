import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { CLAUDE_ACCOUNT_OPTIONS, isSeated, parseKostoloEntry } from '@/lib/kostolo';
import { loadWorkshop } from '@/lib/workshops';
import { saveParticipant } from '../../../actions';

export const metadata: Metadata = { title: 'Résztvevő' };

type Props = { params: Promise<{ slug: string; id: string }>; searchParams: Promise<{ hiba?: string }> };

const vars = (v: Record<string, string>) => v as React.CSSProperties;

// Új ajándékhely (id = „uj”), illetve egy foglalt hely adatainak szerkesztése.
export default async function ParticipantPage({ params, searchParams }: Props) {
  const [{ slug, id }, { hiba }] = await Promise.all([params, searchParams]);
  const { supabase } = await requireAdmin();
  const w = await loadWorkshop({ slug }, { drafts: true });
  if (!w) notFound();
  const isNew = id === 'uj';
  const { data: row } = isNew
    ? { data: null }
    : await supabase.from('company_inquiries').select('id, name, company, email, message, handled_at').eq('id', id).eq('program', w.program).maybeSingle();
  const e = row && { ...row, ...parseKostoloEntry(row.message, row.handled_at) };
  if (!isNew && (!e || !(isSeated(e.status) || e.status === 'gift_released'))) notFound();
  const gift = isNew || !!e?.status.startsWith('gift');
  const back = `/admin/workshop/${w.slug}`;
  // Régebbi, kézzel beírt fiókérték se vesszen el a listából.
  const accounts = [...new Set([...CLAUDE_ACCOUNT_OPTIONS, e?.account ?? ''])].filter(Boolean);

  return (
    <div className="page adm">
      <header className="adm-head">
        <div className="stack" style={vars({ '--gap': '6px' })}>
          <Link href={back} className="eyebrow ws-back">← {w.name}</Link>
          <h1 className="h2" style={{ margin: 0 }}>{isNew ? 'Új ajándékhely' : gift ? 'Ajándékhely szerkesztése' : 'Résztvevő szerkesztése'}</h1>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            {isNew
              ? 'Mentés után a hely azonnal foglalt lesz. Ha még nem tudod, kié, hagyd üresen a mezőket, később pótolhatod.'
              : 'Itt a hely másra is átírható. A mentésről nem megy levél a résztvevőnek.'}
          </p>
        </div>
      </header>

      {hiba && <div className="notice err" role="alert">{hiba}</div>}

      <form action={saveParticipant} className="card stack" style={vars({ '--gap': '14px' })}>
        <input type="hidden" name="program" value={w.program} />
        {e && <input type="hidden" name="id" value={e.id} />}
        <div className="grid" style={vars({ '--min': '260px', '--gap': '14px' })}>
          <label className="field">Név<input className="input" name="name" maxLength={120} required={!gift} defaultValue={e?.name} /></label>
          <label className="field">Cég<input className="input" name="company" maxLength={160} defaultValue={e?.company} /></label>
          <label className="field">E-mail<input className="input" type="email" name="email" maxLength={200} required={!gift} defaultValue={e?.email} /></label>
          <label className="field">Telefon<input className="input" name="phone" maxLength={40} defaultValue={e?.phone} /></label>
          {w.source === 'code' ? (
            <label className="field">Claude-fiók
              <select className="input" name="account" defaultValue={e?.account ?? ''}>
                <option value="">Nem tudom</option>
                {accounts.map((a) => <option key={a}>{a}</option>)}
              </select>
            </label>
          ) : <input type="hidden" name="account" value={e?.account ?? ''} />}
          <label className="field">Étkezési igény<input className="input" name="diet" maxLength={300} defaultValue={e?.diet} placeholder="pl. gluténmentes" /></label>
        </div>
        <label className="field">{e && !gift && w.source === 'code' ? 'Heti nyűg' : 'Megjegyzés'}<textarea className="textarea" name="task" rows={3} maxLength={2000} defaultValue={e?.task} /></label>
        <div className="row" style={vars({ '--gap': '12px' })}>
          <button type="submit" className="btn">{isNew ? 'Ajándékhely hozzáadása' : 'Mentés'}</button>
          <Link href={back} className="btn light">Mégse</Link>
        </div>
      </form>
    </div>
  );
}
