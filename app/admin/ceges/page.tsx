import type { Metadata } from 'next';
import { LeadBoard } from '@/components/LeadBoard';
import { requireAdmin } from '@/lib/auth';
import { programLabel } from '@/lib/ceges';
import type { Lead } from '@/lib/pipeline';
import { WORKSHOP_CODE_PROGRAMS_IN, WORKSHOP_DB_PREFIX } from '@/lib/workshops';
import { deleteEntry } from './actions';

export const metadata: Metadata = { title: 'Vállalati jelentkezések' };

type Row = Omit<Lead, 'company' | 'tag' | 'detail' | 'phone'> & { program: string; company: string; team_size: string; message: string };

export default async function CompanyInquiriesPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from('company_inquiries')
    .select('id, program, name, company, email, team_size, message, created_at, stage, stage_at, note, value_huf, next_step_at')
    .not('program', 'in', WORKSHOP_CODE_PROGRAMS_IN)
    .not('program', 'like', `${WORKSHOP_DB_PREFIX}%`)
    .order('created_at', { ascending: false })
    .returns<Row[]>();
  const leads: Lead[] = (data ?? []).map(({ program, company, team_size, message, ...r }) => ({
    ...r,
    phone: null,
    tag: programLabel(program).split(' – ')[0] || '',
    company: [company, team_size].filter(Boolean).join(' · '),
    detail: message ?? '',
  }));
  return (
    <div className="page">
      <section className="card stack" style={{ '--gap': '18px' } as React.CSSProperties}>
        <div className="stack" style={{ '--gap': '8px' } as React.CSSProperties}>
          <div className="eyebrow">Admin · vállalati oktatás</div>
          <h1 className="h2">Vállalati jelentkezések</h1>
          <p className="muted" style={{ margin: 0 }}>
            A /vallalati-oktatas oldalról érkezett ajánlatkérések. Vidd végig őket a szakaszokon, a jegyzetnél add meg az ajánlat értékét és a következő lépést.
            (A workshopok jelentkezői a Workshop menüben vannak.)
          </p>
        </div>
        <LeadBoard kind="ceges" leads={leads} defaultValue={null} mailSubject="Vállalati Claude-oktatás" deleteAction={deleteEntry} />
      </section>
    </div>
  );
}
