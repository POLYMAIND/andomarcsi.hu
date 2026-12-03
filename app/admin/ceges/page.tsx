import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { formatDate } from '@/lib/format';
import { ConfirmButton } from '@/components/ConfirmButton';
import { deleteEntry, toggleHandled } from './actions';
import { programLabel } from '@/lib/ceges';
import { WORKSHOP_CODE_PROGRAMS_IN, WORKSHOP_DB_PREFIX } from '@/lib/workshops';

export const metadata: Metadata = { title: 'Vállalati jelentkezések' };

type Row = { id: string; program: string; name: string; company: string; email: string; team_size: string; message: string; created_at: string; handled_at: string | null };

export default async function CompanyInquiriesPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('company_inquiries').select('id, program, name, company, email, team_size, message, created_at, handled_at').not('program', 'in', WORKSHOP_CODE_PROGRAMS_IN).not('program', 'like', `${WORKSHOP_DB_PREFIX}%`).order('created_at', { ascending: false }).returns<Row[]>();
  const rows = data ?? [];
  return (
    <div className="page">
      <section className="card stack" style={{ '--gap': '18px' } as React.CSSProperties}>
        <div className="stack" style={{ '--gap': '8px' } as React.CSSProperties}>
          <div className="eyebrow">Admin · vállalati oktatás</div>
          <h1 className="h2">Vállalati jelentkezések</h1>
          <p className="muted" style={{ margin: 0 }}>A /vallalati-oktatas oldalról érkezett ajánlatkérések. Ha felvetted a kapcsolatot, jelöld „Elintézve”-nek. (A workshopok jelentkezői a Workshop menüben vannak.)</p>
        </div>
        <div className="grid" style={{ '--min': '170px', '--gap': '12px' } as React.CSSProperties}>
          <div className="stat"><span className="label">Ajánlatkérés</span><span className="value">{rows.length}</span></div>
          <div className="stat"><span className="label">Még nincs elintézve</span><span className="value">{rows.filter((r) => !r.handled_at).length}</span></div>
        </div>
        {rows.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>Még nincs ajánlatkérés.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Dátum</th><th>Név</th><th>Elérhetőség</th><th>Cég · méret · igény</th><th style={{ textAlign: 'right' }}></th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} style={r.handled_at ? { opacity: 0.55 } : undefined}>
                    <td className="mono" style={{ whiteSpace: 'nowrap' }}>{formatDate(r.created_at)}</td>
                    <td><strong>{r.name}</strong></td>
                    <td>
                      <a href={`mailto:${r.email}?subject=${encodeURIComponent('Vállalati Claude-oktatás')}`}>{r.email}</a>
                      
                    </td>
                    <td style={{ maxWidth: 420, whiteSpace: 'pre-line' }}><span className="pill">{programLabel(r.program).split(' – ')[0] || '—'}</span>{' '}<strong>{r.company || '—'}</strong>{r.team_size ? ` · ${r.team_size}` : ''}{r.message ? `\n${r.message}` : ''}</td>
                    <td style={{ textAlign: 'right' }}>
                      <form action={toggleHandled}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="handled" value={r.handled_at ? '1' : '0'} />
                        <button className="btn light sm" type="submit">{r.handled_at ? 'Visszanyitom' : 'Elintézve'}</button>
                      </form>
                      <form action={deleteEntry} className="adm-del">
                        <input type="hidden" name="id" value={r.id} />
                        <ConfirmButton className="vb-revoke" message={`Biztosan törlöd ${r.name} jelentkezését? Nem vonható vissza.`}>Törlés</ConfirmButton>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
