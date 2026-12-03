import { ConfirmButton } from '@/components/ConfirmButton';
import { formatDate, formatHuf } from '@/lib/format';
import { OPEN_STAGES, STAGES, type Lead, type PipelineKind } from '@/lib/pipeline';
import { moveLead, saveLead } from '@/app/admin/pipeline-actions';

const TZ = 'Europe/Budapest';
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: TZ }); // YYYY-MM-DD
const shortDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('hu-HU', { month: 'short', day: 'numeric', timeZone: TZ });

// Értékes érdeklődők táblája (kanban): szakaszonként egy oszlop, kártyánként jegyzet, várható érték, következő lépés.
export function LeadBoard({
  kind,
  leads,
  defaultValue,
  mailSubject,
  deleteAction,
}: {
  kind: PipelineKind;
  leads: Lead[];
  defaultValue: number | null; // ha a kártyán nincs megadva érték (pl. a mentorprogram ára)
  mailSubject: string;
  deleteAction: (formData: FormData) => Promise<void>;
}) {
  const value = (l: Lead) => l.value_huf ?? defaultValue ?? 0;
  const sum = (ls: Lead[]) => ls.reduce((s, l) => s + value(l), 0);
  const open = leads.filter((l) => OPEN_STAGES.includes(l.stage));
  const won = leads.filter((l) => l.stage === 'nyert');
  const now = today();
  const due = open.filter((l) => l.next_step_at && l.next_step_at <= now);

  return (
    <div className="stack" style={{ '--gap': '18px' } as React.CSSProperties}>
      <div className="grid" style={{ '--min': '170px', '--gap': '12px' } as React.CSSProperties}>
        <div className="stat"><span className="label">Nyitott érdeklődő</span><span className="value">{open.length}</span></div>
        <div className="stat"><span className="label">Nyitott érték</span><span className="value">{formatHuf(sum(open) || 0).replace('Ingyenes', '0 Ft')}</span></div>
        <div className="stat"><span className="label">Megnyert</span><span className="value">{won.length ? formatHuf(sum(won)) : '0 Ft'}</span></div>
        <div className={`stat${due.length ? ' lb-due-stat' : ''}`}><span className="label">Ma esedékes lépés</span><span className="value">{due.length}</span></div>
      </div>

      <div className="lb-board">
        {STAGES.map((s) => {
          const col = leads.filter((l) => l.stage === s.key);
          return (
            <section key={s.key} className={`lb-col s-${s.key}`} aria-label={s.label}>
              <header className="lb-col-head">
                <b>{s.label}</b>
                <span className="mono">{col.length}{col.length && s.key !== 'elveszett' ? ` · ${formatHuf(sum(col)).replace('Ingyenes', '0 Ft')}` : ''}</span>
              </header>
              {col.length === 0 && <p className="lb-empty">{s.hint}</p>}
              {col.map((l) => {
                const overdue = !!l.next_step_at && l.next_step_at <= now && OPEN_STAGES.includes(l.stage);
                const [first, ...rest] = l.detail.trim().split('\n');
                return (
                  <article key={l.id} className={`lb-card${overdue ? ' due' : ''}`}>
                    <div className="lb-card-top">
                      <strong>{l.name}</strong>
                      <span className="mono lb-date" title={`Jelentkezett: ${formatDate(l.created_at)}`}>{formatDate(l.created_at)}</span>
                    </div>
                    {(l.tag || l.company) && (
                      <div className="lb-co">
                        {l.tag && <span className="pill">{l.tag}</span>} {l.company}
                      </div>
                    )}
                    <div className="lb-contact">
                      <a href={`mailto:${l.email}?subject=${encodeURIComponent(mailSubject)}`}>{l.email}</a>
                      {l.phone && <a href={`tel:${l.phone}`}>{l.phone}</a>}
                    </div>
                    {first && (
                      rest.length ? (
                        <details className="lb-detail">
                          <summary>{first}</summary>
                          <p>{rest.join('\n')}</p>
                        </details>
                      ) : (
                        <p className="lb-detail-one">{first}</p>
                      )
                    )}
                    <div className="lb-facts">
                      <span className={l.value_huf ? '' : 'faint'} title={l.value_huf ? 'Várható érték' : 'Alapérték – a jegyzetnél átírhatod'}>{value(l) ? formatHuf(value(l)) : 'Érték: —'}</span>
                      {l.next_step_at && <span className={overdue ? 'lb-overdue' : ''}>Köv. lépés: {shortDate(l.next_step_at)}</span>}
                    </div>
                    {l.note && <p className="lb-note">{l.note}</p>}

                    <form action={moveLead} className="lb-move">
                      <input type="hidden" name="kind" value={kind} />
                      <input type="hidden" name="id" value={l.id} />
                      <select name="stage" defaultValue={l.stage} aria-label="Szakasz">
                        {STAGES.map((x) => <option key={x.key} value={x.key}>{x.short}</option>)}
                      </select>
                      <button className="btn light sm" type="submit">Mehet</button>
                    </form>

                    <details className="lb-edit">
                      <summary>Jegyzet, érték, következő lépés</summary>
                      <form action={saveLead} className="stack" style={{ '--gap': '8px' } as React.CSSProperties}>
                        <input type="hidden" name="kind" value={kind} />
                        <input type="hidden" name="id" value={l.id} />
                        <textarea className="input" name="note" rows={4} defaultValue={l.note} placeholder="Mit beszéltetek, mire vár, mi a következő lépés…" />
                        <label className="lb-field">Várható érték (Ft)<input className="input" name="value_huf" inputMode="numeric" defaultValue={l.value_huf ?? ''} placeholder={defaultValue ? String(defaultValue) : 'pl. 450000'} /></label>
                        <label className="lb-field">Következő lépés<input className="input" type="date" name="next_step_at" defaultValue={l.next_step_at ?? ''} /></label>
                        <button className="btn sm" type="submit">Mentés</button>
                      </form>
                      <form action={deleteAction} className="adm-del">
                        <input type="hidden" name="id" value={l.id} />
                        <ConfirmButton className="vb-revoke" message={`Biztosan törlöd ${l.name} jelentkezését? Nem vonható vissza.`}>Törlés</ConfirmButton>
                      </form>
                    </details>
                  </article>
                );
              })}
            </section>
          );
        })}
      </div>
    </div>
  );
}
