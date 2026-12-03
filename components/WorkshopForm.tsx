import Link from 'next/link';
import { saveWorkshop, deleteWorkshop } from '@/app/admin/workshop/actions';
import { ConfirmButton } from '@/components/ConfirmButton';
import { isoToBudapestLocal } from '@/lib/format';
import type { Workshop } from '@/lib/workshops';

const gap = (g: string) => ({ '--gap': g }) as React.CSSProperties;

// Új workshop meghirdetése / meglévő szerkesztése. A mentés a saveWorkshop server actionben validál.
export function WorkshopForm({ w, error }: { w?: Workshop; error?: string }) {
  const start = w ? isoToBudapestLocal(w.startsAt) : '';
  const endTime = w ? isoToBudapestLocal(w.endsAt).slice(11, 16) : '';
  const earlyDate = w?.earlyUntil ? isoToBudapestLocal(w.earlyUntil).slice(0, 10) : '';
  return (
    <div className="page adm">
      <header className="adm-head">
        <div className="stack" style={gap('6px')}>
          <Link href={w ? `/admin/workshop/${w.slug}` : '/admin/workshop'} className="eyebrow ws-back">← {w ? w.name : 'Workshopok'}</Link>
          <h1 className="h2" style={{ margin: 0 }}>{w ? 'Workshop szerkesztése' : 'Új workshop'}</h1>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            Mentés után a workshop megkapja a saját oldalát (andormarcsi.hu/workshop/…) jelentkezéssel és bankkártyás fizetéssel. Amíg nincs bepipálva a „Megjelenik az oldalon”, csak te látod.
          </p>
        </div>
      </header>

      {error && <div className="notice err" role="alert">{error}</div>}

      <form action={saveWorkshop} className="stack" style={gap('20px')}>
        {w?.id && <input type="hidden" name="id" value={w.id} />}
        {w && <input type="hidden" name="current_slug" value={w.slug} />}

        <section className="card stack" style={gap('14px')}>
          <h2 className="h3" style={{ margin: 0 }}>Alapadatok</h2>
          <div className="grid" style={{ '--min': '260px', '--gap': '14px' } as React.CSSProperties}>
            <label className="field">Név<input className="input" name="name" required defaultValue={w?.name} placeholder="pl. Claude haladóknak" /></label>
            <label className="field">URL-név (üresen hagyva a névből)<input className="input" name="slug" defaultValue={w?.slug} placeholder="pl. claude-haladoknak" /></label>
          </div>
          <label className="field">Egy mondatban, kinek és miről szól<input className="input" name="subtitle" defaultValue={w?.subtitle} placeholder="pl. Élő workshop vállalkozóknak, akik már használják a Claude-ot." /></label>
          <label className="field">Leírás (bekezdések között hagyj egy üres sort)<textarea className="textarea" name="description" rows={6} defaultValue={w?.description} /></label>
        </section>

        <section className="card stack" style={gap('14px')}>
          <h2 className="h3" style={{ margin: 0 }}>Időpont és helyszín</h2>
          <div className="grid" style={{ '--min': '200px', '--gap': '14px' } as React.CSSProperties}>
            <label className="field">Kezdés<input className="input" type="datetime-local" name="starts_at" required defaultValue={start} /></label>
            <label className="field">Befejezés (óra:perc)<input className="input" type="time" name="end_time" required defaultValue={endTime} /></label>
            <label className="field">Érkezés (nem kötelező)<input className="input" name="arrival" defaultValue={w?.arrival} placeholder="pl. 8:45" /></label>
          </div>
          <div className="grid" style={{ '--min': '260px', '--gap': '14px' } as React.CSSProperties}>
            <label className="field">Helyszín neve<input className="input" name="venue" required defaultValue={w?.venue} placeholder="pl. Pizzabar Pomo D'oro" /></label>
            <label className="field">Cím<input className="input" name="venue_address" defaultValue={w?.venueAddress} placeholder="pl. 1051 Budapest, Arany János utca 9." /></label>
          </div>
        </section>

        <section className="card stack" style={gap('14px')}>
          <h2 className="h3" style={{ margin: 0 }}>Létszám és ár</h2>
          <div className="grid" style={{ '--min': '200px', '--gap': '14px' } as React.CSSProperties}>
            <label className="field">Helyek száma<input className="input" type="number" name="seats" min={1} required defaultValue={w?.seats ?? 12} /></label>
            <label className="field">Ennyi fővel indul<input className="input" type="number" name="min_seats" min={1} required defaultValue={w?.minSeats ?? 5} /></label>
            <label className="field">Teljes ár (Ft)<input className="input" type="number" name="full_price_huf" min={1} step={100} required defaultValue={w?.fullPriceHuf} placeholder="pl. 39900" /></label>
            <label className="field">Early bird ár (Ft, nem kötelező)<input className="input" type="number" name="early_price_huf" min={1} step={100} defaultValue={w?.earlyPriceHuf ?? ''} placeholder="pl. 29900" /></label>
            <label className="field">Early bird utolsó napja<input className="input" type="date" name="early_until" defaultValue={earlyDate} /></label>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: 13 }}>Az ár végösszeg (alanyi adómentes, ÁFA nélkül). Az adminban a foglalt helyek jelölése narancs, amíg nincs meg az induló létszám, utána zöld.</p>
        </section>

        <section className="card stack" style={gap('14px')}>
          <h2 className="h3" style={{ margin: 0 }}>A workshop tartalma</h2>
          <label className="field">
            Program (soronként egy blokk: „időpont · cím – leírás”)
            <textarea className="textarea" name="agenda" rows={5} defaultValue={w?.agenda} placeholder={'9:00 · Bemelegítés – rendbe tesszük a fiókokat\n10:00 · Projektek – feltöltjük a céged anyagait'} />
          </label>
          <div className="grid" style={{ '--min': '300px', '--gap': '14px' } as React.CSSProperties}>
            <label className="field">
              Mit tartalmaz az ár (soronként egy)
              <textarea className="textarea" name="included" rows={4} defaultValue={w?.included} placeholder={'4 óra élő oktatás, kis csoportban\nEbéd itallal\nA diák letölthetően'} />
            </label>
            <label className="field">
              Mit hozzon magával (soronként egy: „mit – miért”)
              <textarea className="textarea" name="bring" rows={4} defaultValue={w?.bring} placeholder={'Laptop – töltővel\nFizetős Claude-fiók – a Pro elég'} />
            </label>
          </div>
        </section>

        <section className="card stack" style={gap('14px')}>
          <label className="check"><input type="checkbox" name="published" defaultChecked={w?.published ?? false} /> Megjelenik az oldalon (lehet rá jelentkezni és fizetni)</label>
          <div className="row" style={{ '--gap': '12px' } as React.CSSProperties}>
            <button type="submit" className="btn">{w ? 'Mentés' : 'Workshop létrehozása'}</button>
            <Link href={w ? `/admin/workshop/${w.slug}` : '/admin/workshop'} className="btn light">Mégse</Link>
          </div>
        </section>
      </form>

      {w?.id && (
        <form action={deleteWorkshop} className="ws-delete">
          <input type="hidden" name="id" value={w.id} />
          <input type="hidden" name="current_slug" value={w.slug} />
          <ConfirmButton className="vb-revoke" message={`Biztosan törlöd a(z) „${w.name}” workshopot? Nem vonható vissza.`}>Workshop törlése</ConfirmButton>
          <span className="muted"> · csak akkor törölhető, ha még nincs rá jelentkező</span>
        </form>
      )}
    </div>
  );
}
