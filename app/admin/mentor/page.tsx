import type { Metadata } from 'next';
import { LeadBoard } from '@/components/LeadBoard';
import { requireAdmin } from '@/lib/auth';
import { ACADEMY_PRICES } from '@/lib/polyakademia';
import type { Lead } from '@/lib/pipeline';
import { deleteEntry } from './actions';

export const metadata: Metadata = { title: 'Mentor-jelentkezések' };

type Row = Omit<Lead, 'company' | 'tag' | 'detail'> & { business: string };

export default async function MentorApplicationsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from('mentor_applications')
    .select('id, name, email, phone, business, created_at, stage, stage_at, note, value_huf, next_step_at')
    .order('created_at', { ascending: false })
    .returns<Row[]>();
  const leads: Lead[] = (data ?? []).map(({ business, ...r }) => ({ ...r, company: '', tag: '', detail: business ?? '' }));
  return (
    <div className="page">
      <section className="card stack" style={{ '--gap': '18px' } as React.CSSProperties}>
        <div className="stack" style={{ '--gap': '8px' } as React.CSSProperties}>
          <div className="eyebrow">Admin · PolySuli</div>
          <h1 className="h2">Mentor-jelentkezések</h1>
          <p className="muted" style={{ margin: 0 }}>
            A mentorprogramra (249 000 Ft, 10 online óra, legfeljebb két témakör) jelentkezők; a választott témakör a leírás elején áll.
            Vidd végig őket a szakaszokon, írj jegyzetet, és állíts be következő lépést – a ma esedékesek narancs kerettel jelennek meg.
          </p>
        </div>
        <LeadBoard kind="mentor" leads={leads} defaultValue={ACADEMY_PRICES.mentor} mailSubject="PolySuli mentorprogram" deleteAction={deleteEntry} />
      </section>
    </div>
  );
}
