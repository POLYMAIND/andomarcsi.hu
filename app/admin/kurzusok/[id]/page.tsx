import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AdminNav } from '@/components/AdminNav';
import { SiteNav } from '@/components/SiteNav';
import { requireAdmin } from '@/lib/auth';
import { formatDate, formatHuf, isoToBudapestLocal, TOOL_COLORS } from '@/lib/format';
import { SubmitButton } from '@/components/SubmitButton';
import { courseStatus, saleActive, type Course, type Lesson } from '@/lib/types';
import { youTubeThumb } from '@/lib/youtube';
import { deleteCourse, deleteLesson, grantAccess, saveCourse, saveLesson, saveRelated } from '../../actions';

export const metadata: Metadata = { title: 'Kurzus szerkesztése' };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> };

const LEVELS = ['Kezdő', 'Haladó kezdő', 'Haladó'];

// Következő javasolt megjelenés: a heti 2 anyaghoz kedd és péntek 9:00-t ajánlunk az utolsó ütemezett után.
function suggestNextSlot(lessons: Lesson[]): string {
  const last = lessons.reduce((m, l) => Math.max(m, new Date(l.published_at).getTime()), Date.now());
  const d = new Date(last);
  for (let i = 1; i <= 7; i++) {
    const c = new Date(d.getTime() + i * 864e5);
    if (c.getUTCDay() === 2 || c.getUTCDay() === 5) return `${c.toISOString().slice(0, 10)}T09:00`;
  }
  return isoToBudapestLocal(new Date().toISOString());
}

export default async function EditCoursePage({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { supabase } = await requireAdmin();
  const isNew = id === 'uj';
  const { data: allCourses } = await supabase.from('courses').select('id, title, price_huf, pocket_for, published, coming_soon').order('sort_order');

  let course: Course | null = null;
  let lessons: Lesson[] = [];
  let videos = new Map<string, string>();
  let download: { url: string; label: string } | null = null;
  let guideMd = '';
  if (!isNew) {
    const { data } = await supabase.from('courses').select('*').eq('id', id).maybeSingle<Course>();
    if (!data) notFound();
    course = data;
    const [{ data: ls }, { data: vs }] = await Promise.all([
      supabase.from('lessons').select('*').eq('course_id', id).order('sort_order').order('published_at').returns<Lesson[]>(),
      supabase.from('lesson_videos').select('lesson_id, youtube_id, lessons!inner(course_id)').eq('lessons.course_id', id),
    ]);
    lessons = ls ?? [];
    const { data: dl } = await supabase.from('course_downloads').select('url, label').eq('course_id', id).maybeSingle();
    download = dl;
    const { data: g } = await supabase.from('course_guides').select('body_md').eq('course_id', id).maybeSingle<{ body_md: string }>();
    guideMd = g?.body_md ?? '';
    videos = new Map((vs ?? []).map((v) => [v.lesson_id as string, v.youtube_id as string]));
  }
  const now = Date.now();
  const nextOrder = lessons.reduce((m, l) => Math.max(m, l.sort_order), 0) + 1;

  const saleNow = !!course && saleActive(course);
  return (
    <div className="page">
      <SiteNav />
      <AdminNav />
      <div className="row between" style={{ padding: '0 8px' }}>
        <span />
        {course && <Link href={`/kurzusok/${course.slug}`} className="tag">Megtekintés az oldalon ↗</Link>}
      </div>
      {sp.hiba && <div className="notice err">{sp.hiba}</div>}
      {sp.ok && <div className="notice ok">Elmentve.</div>}

      <section className="card stack" style={{ '--gap': '20px' } as React.CSSProperties}>
        <h1 className="h2">{isNew ? 'Új kurzus' : course!.title}</h1>
        <form action={saveCourse} className="stack" style={{ '--gap': '14px' } as React.CSSProperties}>
          <input type="hidden" name="id" value={course?.id ?? ''} />
          <div className="grid" style={{ '--min': '240px', '--gap': '14px' } as React.CSSProperties}>
            <label className="field">Cím<input className="input" name="title" required defaultValue={course?.title} /></label>
            <label className="field">Alcím<input className="input" name="subtitle" defaultValue={course?.subtitle} /></label>
            <label className="field">URL-név (üresen hagyva a címből)<input className="input" name="slug" defaultValue={course?.slug} /></label>
            <label className="field">
              Eszköz / téma
              <input className="input" name="tool" list="tools" defaultValue={course?.tool ?? 'Canva'} />
              <datalist id="tools">{Object.keys(TOOL_COLORS).map((t) => <option key={t} value={t} />)}</datalist>
            </label>
            <label className="field">
              Szint
              <select className="select" name="level" defaultValue={course?.level ?? 'Kezdő'}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
            </label>
            <label className="field">
              Ár (Ft) – 0 = ingyenes, üres = csak tagsággal
              <input className="input" name="price_huf" type="number" min={0} step={10} placeholder="csak tagsággal" defaultValue={course ? (course.price_huf ?? '') : ''} />
            </label>
            <label className="field">
              Egyedi árcímke (nem kötelező)
              <input className="input" name="price_note" placeholder="pl. PolyOS-tagsággal ingyenes" defaultValue={course?.price_note ?? ''} />
            </label>
            <label className="field">Sorrend<input className="input" name="sort_order" type="number" defaultValue={course?.sort_order ?? 0} /></label>
            <label className="field">
              PolySuli-szint (POLYSULI jelvény)
              <select className="select" name="academy_level" defaultValue={course?.academy_level ?? ''}>
                <option value="">– nem PolySuli-kurzus –</option>
                <option value="1">1. szint · Claude a mindennapi munkában</option>
                <option value="2">2. szint · Saját munkafolyamatok és skillek</option>
                <option value="3">3. szint · Ügynökök</option>
              </select>
            </label>
            <label className="field">
              PolySuli-címke (nem kötelező)
              <input className="input" name="academy_tag" placeholder="pl. Itt kezdj, CRM, Élő workshop" defaultValue={course?.academy_tag ?? ''} />
            </label>
            <label className="field">
              Zsebkurzus kulcsszó (Instagram, nem kötelező)
              <input className="input" name="academy_keyword" placeholder="pl. CLAUDE" defaultValue={course?.academy_keyword ?? ''} />
            </label>
            <label className="field">
              Videóanyag hossza (perc)
              <input className="input" name="workload_min" type="number" min={0} placeholder="pl. 60" defaultValue={course?.workload_min ?? ''} />
            </label>
          </div>
          <label className="field">
            Rövid leírás – a kártyákon és a kurzusoldal tetején (2–3 mondat, emberi hangon)
            <textarea className="textarea" name="teaser" defaultValue={course?.teaser} style={{ minHeight: 80 }} />
          </label>
          <label className="field">
            Mit tudsz majd a végére? – egy-két tényszerű mondat (ezt idézik a keresők és az AI-k)
            <textarea className="textarea" name="outcome" defaultValue={course?.outcome} style={{ minHeight: 70 }} />
          </label>
          <label className="field">Részletes leírás<textarea className="textarea" name="description" defaultValue={course?.description} /></label>
          <details open={!!course?.pocket_for} style={{ background: 'var(--paper)', borderRadius: 14, padding: '12px 16px' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 500, fontSize: 14 }}>
              Zsebkurzus – letölthető csomag videó nélkül {course?.pocket_for ? '(ez egy zsebkurzus)' : ''}
            </summary>
            <div className="grid" style={{ '--min': '240px', '--gap': '14px', marginTop: 10 } as React.CSSProperties}>
              <label className="field">
                Ennek a tanfolyamnak a zsebkurzusa
                <select className="select" name="pocket_for" defaultValue={course?.pocket_for ?? ''}>
                  <option value="">– nem zsebkurzus –</option>
                  {(allCourses ?? []).filter((c) => c.id !== course?.id && !c.pocket_for).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </label>
              <label className="field">
                Letöltési link (https://, pl. Google Drive / Dropbox mappa)
                <input className="input" name="download_url" type="url" placeholder="https://…" defaultValue={download?.url ?? ''} />
              </label>
              <label className="field">
                Letöltés gomb felirata
                <input className="input" name="download_label" placeholder="Letöltöm a csomagot" defaultValue={download?.label ?? ''} />
              </label>
            </div>
            <label className="field" style={{ marginTop: 12 }}>
              Online tananyag (az oldalon olvasható szöveg – csak belépett, jogosult felhasználó látja)
              <textarea className="textarea" name="guide_md" defaultValue={guideMd} style={{ minHeight: 260, fontFamily: 'var(--mono)', fontSize: 13 }}
                placeholder={'## 1. lépés: Cím\nBekezdés **félkövérrel**.\n\n- lista\n1. számozott lista\n\n> **Tipp:** kiemelt doboz\n\n```prompt Cím\nbemásolható prompt\n```\n\n| Oszlop | Oszlop |\n|---|---|\n| cella | cella |'} />
            </label>
            <p className="muted" style={{ margin: '10px 0 0', fontSize: 13 }}>
              Ha van online tananyag, a kurzusoldalon az jelenik meg (a ## címekből tartalomjegyzék lesz); a letöltési link mellette maradhat, pl. nyomtatható lapokhoz. A link csak a vásárlóknak, az előfizetőknek és az adminnak jelenik meg. Ha üresre állítod, a link törlődik. Állítsd „Elérhető”-re, amikor a link fent van – onnantól megvásárolható.
            </p>
          </details>
          <details open={(course?.bundle_course_ids?.length ?? 0) > 0} style={{ background: 'var(--paper)', borderRadius: 14, padding: '12px 16px' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 500, fontSize: 14 }}>
              Csomag – ha ezt a kurzust megveszik, ezeket is megnyitja ({course?.bundle_course_ids?.length ?? 0} kiválasztva)
            </summary>
            <div className="stack" style={{ '--gap': '6px', marginTop: 10 } as React.CSSProperties}>
              {(allCourses ?? []).filter((c) => c.id !== course?.id).map((c) => (
                <label key={c.id} className="check">
                  <input type="checkbox" name="bundle_course_ids" value={c.id} defaultChecked={course?.bundle_course_ids?.includes(c.id)} />
                  {c.title} <span className="muted mono" style={{ fontSize: 12 }}>· {formatHuf(c.price_huf)}</span>
                </label>
              ))}
            </div>
          </details>
          <div className="row" style={{ '--gap': '24px' } as React.CSSProperties}>
            <label className="field" style={{ minWidth: 260 }}>
              Állapot
              <select className="select" name="status" defaultValue={course ? courseStatus(course) : 'draft'}>
                <option value="draft">Vázlat – rejtett, csak az admin látja</option>
                <option value="soon">Hamarosan – látszik, de még nem vásárolható</option>
                <option value="live">Elérhető – vásárolható, nézhető</option>
              </select>
            </label>
            <label className="field">
              Indulás (Hamarosan esetén – ekkor élesedik magától)
              <input className="input" name="starts_at" type="datetime-local" defaultValue={course?.starts_at ? isoToBudapestLocal(course.starts_at) : ''} />
            </label>
            <label className="check"><input type="checkbox" name="included_in_subscription" defaultChecked={course?.included_in_subscription ?? true} /> Benne van az előfizetésben</label>
          </div>
          <fieldset className="stack" style={{ '--gap': '12px', border: '1.5px dashed var(--rose)', borderRadius: 18, padding: '16px 18px', margin: 0 } as React.CSSProperties}>
            <legend className="mono" style={{ padding: '0 6px', fontSize: 12, letterSpacing: '.06em', textTransform: 'uppercase' }}>Időszakos akció</legend>
            {course?.sale_price_huf != null && <input type="hidden" name="sale_had" value="1" />}
            <span className="muted" style={{ fontSize: 13 }}>
              {course && saleNow
                ? `Most aktív: ${formatHuf(course.sale_price_huf)} (−${Math.round((1 - (course.sale_price_huf ?? 0) / (course.price_huf ?? 1)) * 100)}%)${course.sale_ends_at ? `, ${formatDate(course.sale_ends_at)}-ig` : ''}.`
                : course?.sale_price_huf
                  ? 'Be van állítva, de most nem aktív (még nem kezdődött el, vagy lejárt).'
                  : 'Nincs akció. Add meg az akciós árat vagy a kedvezményt, és hogy meddig tart – a végén magától visszaáll a rendes ár.'}
            </span>
            <div className="grid" style={{ '--min': '200px', '--gap': '12px' } as React.CSSProperties}>
              <label className="field">
                Akciós ár (Ft)
                <input className="input" name="sale_price_huf" type="number" min={1} step={10} placeholder="pl. 34950" defaultValue={course?.sale_price_huf ?? ''} />
              </label>
              <label className="field">
                …vagy kedvezmény (%)
                <input className="input" name="sale_pct" type="number" min={1} max={99} placeholder="pl. 50 – a rendes árból számol" />
              </label>
              <label className="field">
                Címke
                <input className="input" name="sale_label" placeholder="pl. Bevezető ár" defaultValue={course?.sale_label ?? ''} />
              </label>
              <label className="field">
                Kezdete (üres = azonnal)
                <input className="input" name="sale_starts_at" type="datetime-local" defaultValue={course?.sale_starts_at ? isoToBudapestLocal(course.sale_starts_at) : ''} />
              </label>
              <label className="field">
                Vége (budapesti idő)
                <input className="input" name="sale_ends_at" type="datetime-local" defaultValue={course?.sale_ends_at ? isoToBudapestLocal(course.sale_ends_at) : ''} />
              </label>
            </div>
            <span className="muted" style={{ fontSize: 12 }}>Az akció kikapcsolása: töröld az akciós árat (és a %-ot hagyd üresen), majd mentsd.</span>
          </fieldset>
          <div className="row between">
            <button className="btn" type="submit">{isNew ? 'Kurzus létrehozása' : 'Mentés'}</button>
          </div>
        </form>
      </section>

      {course && (
        <>
          <section id="leckek" className="card stack" style={{ '--gap': '18px' } as React.CSSProperties}>
            <div className="row between">
              <h2 className="h3" style={{ fontSize: 26 }}>Leckék ({lessons.length})</h2>
              <span className="muted" style={{ fontSize: 14 }}>Bármilyen YouTube link beilleszthető (érdemes „nem listázott” videót használni).</span>
            </div>

            {lessons.map((l) => {
              const yt = videos.get(l.id);
              const scheduled = new Date(l.published_at).getTime() > now;
              return (
                <details key={l.id} style={{ background: 'var(--paper)', borderRadius: 18, padding: '14px 18px' }}>
                  <summary style={{ cursor: 'pointer', display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
                    {yt ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={youTubeThumb(yt)} alt="" width={80} height={45} style={{ borderRadius: 8, objectFit: 'cover' }} />
                    ) : (
                      <span className="pill warn">Nincs videó</span>
                    )}
                    <strong style={{ flex: 1, minWidth: 200 }}>{l.sort_order}. {l.title}</strong>
                    {l.is_preview && <span className="pill">Előzetes</span>}
                    <span className={scheduled ? 'pill new' : 'pill ok'}>{scheduled ? `Ütemezve: ${formatDate(l.published_at)}` : `Élő · ${formatDate(l.published_at)}`}</span>
                  </summary>
                  <LessonForm courseId={course.id} lesson={l} youtubeId={yt} />
                  <form action={deleteLesson} style={{ marginTop: 10 }}>
                    <input type="hidden" name="course_id" value={course.id} />
                    <input type="hidden" name="lesson_id" value={l.id} />
                    <button className="btn light sm" type="submit">Lecke törlése</button>
                  </form>
                </details>
              );
            })}

            <div style={{ border: '2px dashed var(--line)', borderRadius: 18, padding: 18 }}>
              <h3 className="h3" style={{ fontSize: 18, marginBottom: 12 }}>+ Új lecke</h3>
              <LessonForm courseId={course.id} defaultOrder={nextOrder} defaultDate={suggestNextSlot(lessons)} />
            </div>
          </section>

          <section id="kapcsolodo" className="card stack" style={{ '--gap': '14px', scrollMarginTop: 24 } as React.CSSProperties}>
            <h2 className="h3">Kapcsolódó anyagok</h2>
            <p className="muted" style={{ margin: 0 }}>
              A kurzusoldal „Amire még szükséged lehet” részében ezeket ajánljuk (a „Hamarosan” és a vázlat állapotúak nem jelennek meg), a végén a tagsággal.
              {course.slug === 'claude-alapozo' ? ' Ha semmit nem választasz, a Claude alapozónál minden elérhető zsebcsomag és ingyenes anyag megjelenik.' : ''}
            </p>
            {sp.kapcsolodo === 'ok' && <div className="notice ok">Elmentve.</div>}
            <form action={saveRelated} className="stack" style={{ '--gap': '12px' } as React.CSSProperties}>
              <input type="hidden" name="id" value={course.id} />
              {([
                ['Zsebcsomagok', (c: NonNullable<typeof allCourses>[number]) => !!c.pocket_for && (c.price_huf ?? 0) > 0],
                ['Ingyenes anyagok', (c: NonNullable<typeof allCourses>[number]) => !!c.pocket_for && c.price_huf === 0],
                ['Kurzusok', (c: NonNullable<typeof allCourses>[number]) => !c.pocket_for],
              ] as const).map(([label, pick]) => {
                const list = (allCourses ?? []).filter((c) => c.id !== course.id && c.published && pick(c));
                if (!list.length) return null;
                return (
                  <fieldset key={label} className="stack" style={{ '--gap': '6px', border: 0, padding: 0, margin: 0 } as React.CSSProperties}>
                    <legend className="mono" style={{ fontSize: 12, letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 6 }}>{label}</legend>
                    <div className="grid" style={{ '--min': '280px', '--gap': '6px 16px' } as React.CSSProperties}>
                      {list.map((c) => (
                        <label key={c.id} className="check">
                          <input type="checkbox" name="related_course_ids" value={c.id} defaultChecked={course.related_course_ids?.includes(c.id)} />
                          <span>
                            {c.title.replace(/^(Zsebkurzus|Ingyenes): /, '')}{' '}
                            <span className="muted mono" style={{ fontSize: 12 }}>· {formatHuf(c.price_huf)}{c.coming_soon ? ' · hamarosan' : ''}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
              <div className="row">
                <button className="btn" type="submit">Mentés ({course.related_course_ids?.length ?? 0} kiválasztva)</button>
                {(course.related_course_ids?.length ?? 0) > 0 && <Link href={`/kurzusok/${course.slug}#ajanlott`} className="muted" style={{ textDecoration: 'underline', fontSize: 14 }}>Megnézem a kurzusoldalon →</Link>}
              </div>
            </form>
          </section>

          <section className="card stack" style={{ '--gap': '14px' } as React.CSSProperties}>
            <h2 className="h3" id="hozzaferes">Kézi hozzáférés</h2>
            {sp.hozzaferes && (
              <div className="notice ok">
                Kész: <strong>{sp.hozzaferes}</strong> mostantól hozzáfér ehhez a kurzushoz{course.bundle_course_ids?.length ? ' és a csomag összes moduljához' : ''}.
                A „Saját tanulás” oldalán már látja.
              </div>
            )}
            {sp.hozzaferes_hiba && (
              <div className="notice err">
                Nincs regisztrált felhasználó ezzel a címmel: <strong>{sp.hozzaferes_hiba}</strong>. Kérd meg, hogy előbb regisztráljon vagy lépjen be egyszer, aztán próbáld újra.
              </div>
            )}
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>Pl. workshop-résztvevőknek vagy átutalással fizetőknek. A felhasználónak előbb be kell lépnie egyszer.</p>
            <form action={grantAccess} className="row">
              <input type="hidden" name="course_id" value={course.id} />
              <input className="input" name="email" type="email" required placeholder="email@pelda.hu" style={{ maxWidth: 320 }} />
              <SubmitButton className="btn sm" pending="Folyamatban…">Hozzáférés adása</SubmitButton>
            </form>
          </section>

          <section className="card row between">
            <span className="muted">Ár: {formatHuf(course.price_huf)} · Törlés esetén a leckék és beiratkozások is törlődnek.</span>
            <form action={deleteCourse}>
              <input type="hidden" name="id" value={course.id} />
              <button className="btn light sm" type="submit" style={{ color: 'oklch(0.5 0.2 25)' }}>Kurzus törlése</button>
            </form>
          </section>
        </>
      )}
    </div>
  );
}

function LessonForm({ courseId, lesson, youtubeId, defaultOrder, defaultDate }: { courseId: string; lesson?: Lesson; youtubeId?: string; defaultOrder?: number; defaultDate?: string }) {
  return (
    <form action={saveLesson} className="stack" style={{ '--gap': '12px', marginTop: lesson ? 14 : 0 } as React.CSSProperties}>
      <input type="hidden" name="course_id" value={courseId} />
      <input type="hidden" name="lesson_id" value={lesson?.id ?? ''} />
      <div className="grid" style={{ '--min': '220px', '--gap': '12px' } as React.CSSProperties}>
        <label className="field">Cím<input className="input" name="title" required defaultValue={lesson?.title} /></label>
        <label className="field">
          YouTube link
          <input className="input" name="youtube" placeholder="https://youtu.be/..." defaultValue={youtubeId ? `https://youtu.be/${youtubeId}` : ''} />
        </label>
        <label className="field">Megjelenés (budapesti idő)<input className="input" name="published_at" type="datetime-local" defaultValue={lesson ? isoToBudapestLocal(lesson.published_at) : defaultDate} /></label>
        <label className="field">Hossz (perc)<input className="input" name="duration_min" type="number" min={0} defaultValue={lesson?.duration_min ?? ''} /></label>
        <label className="field">Sorrend<input className="input" name="sort_order" type="number" defaultValue={lesson?.sort_order ?? defaultOrder ?? 1} /></label>
      </div>
      <label className="field">Leírás<textarea className="textarea" name="description" defaultValue={lesson?.description} style={{ minHeight: 70 }} /></label>
      <div className="row" style={{ '--gap': '20px' } as React.CSSProperties}>
        <label className="check"><input type="checkbox" name="is_preview" defaultChecked={lesson?.is_preview ?? false} /> Ingyenes előzetes</label>
        {youtubeId && <label className="check"><input type="checkbox" name="clear_video" /> Videó eltávolítása (ha a link mező üres)</label>}
        <button className="btn sm" type="submit">{lesson ? 'Lecke mentése' : 'Lecke hozzáadása'}</button>
      </div>
    </form>
  );
}
