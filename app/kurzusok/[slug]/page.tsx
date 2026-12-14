import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { AlapozoExtras } from '@/components/AlapozoExtras';
import { FOUNDATION_EXTRAS_INTRO, loadRelatedExtras } from '@/lib/related';
import { BuyBox } from '@/components/BuyBox';
import { PixelEvent } from '@/components/PixelEvent';
import { DownloadLink } from '@/components/DownloadLink';
import { ChatWidget } from '@/components/ChatWidget';
import { FaqList } from '@/components/FaqList';
import { GuideView } from '@/components/GuideView';
import { JsonLd } from '@/components/JsonLd';
import { LeadMagnetForm } from '@/components/LeadMagnetForm';
import { SiteNav } from '@/components/SiteNav';
import { TestimonialForm } from '@/components/TestimonialForm';
import { getCurrentUser } from '@/lib/auth';
import { courseAccessible, getUserAccess } from '@/lib/data';
import { formatHuf, priceLabel } from '@/lib/format';
import { CourseCover } from '@/components/CourseCover';
import { PriceTag } from '@/components/PriceTag';
import { PsHeroVideo } from '@/components/PsHeroVideo';
import { TrailBall } from '@/components/kkv/TrailBall';
import { PROMO_VIDEO } from '@/components/ClaudeAlapozoSection';
import { existsSync } from 'fs';
import path from 'path';
import { guideOutline, parseGuide } from '@/lib/guide';
import { courseFaq, courseHeading, courseSchema, faqPage, graph, ORGANIZATION, COURSE_CANONICAL, seoTitle, metaDescription } from '@/lib/seo';
import { createAdminClient, createClient } from '@/lib/supabase/server';
import { courseLeadCookie, courseLeadKey, verifyLead } from '@/lib/lead-magnets';
import { ACADEMY, byPackageOrder, FOUNDATION_SLUG, packageKind } from '@/lib/polyakademia';
import { lessonNo, withStart, withStartAll, type Course, type Lesson } from '@/lib/types';
import { youTubeThumb } from '@/lib/youtube';
import { lessonsWithVideo, videoThumbUrl } from '@/lib/video-preview';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('courses').select('title, subtitle, teaser, level, pocket_for').eq('slug', slug).maybeSingle();
  if (!data) return {};
  const description = metaDescription(data.teaser || data.subtitle || '');
  return {
    title: seoTitle(courseHeading(data)),
    description,
    alternates: { canonical: COURSE_CANONICAL[slug] ?? `/kurzusok/${slug}` },
    openGraph: { title: courseHeading(data), description, url: `/kurzusok/${slug}`, siteName: 'andormarcsi.hu', locale: 'hu_HU', type: 'website', images: ['/opengraph-image.png'] },
  };
}

export default async function CoursePage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const { supabase, user, profile } = await getCurrentUser();
  const { data: rawCourse } = await supabase.from('courses').select('*').eq('slug', slug).maybeSingle<Course>();
  const course = rawCourse ? withStart(rawCourse) : null;
  if (!course) {
    // Még nem közzétett tanfolyam (pl. külső oldalról, a polymaind.hu PolySuliból linkelve): ha van élő zsebkurzusa, oda visz.
    // A keresési rész (utm_…) megmarad.
    const pocket = await livePocketOf(slug);
    if (pocket) {
      const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString();
      redirect(`/kurzusok/${pocket}${qs ? `?${qs}` : ''}`);
    }
    notFound();
  }

  const isBundle = (course.bundle_course_ids ?? []).length > 0;
  const [{ data: lessons }, access, { data: bundleItems }, { data: bundlesWithThis }] = await Promise.all([
    supabase.from('lessons').select('*').eq('course_id', course.id).lte('published_at', new Date().toISOString()).order('sort_order').returns<Lesson[]>(),
    getUserAccess(supabase, user?.id),
    // csomag esetén: a benne lévő kurzusok
    isBundle
      ? supabase.from('courses').select('*').in('id', course.bundle_course_ids).order('sort_order').returns<Course[]>()
      : Promise.resolve({ data: [] as Course[] }),
    // modul esetén: azok a csomagok, amikben benne van (csomagajánlathoz)
    supabase.from('courses').select('*').contains('bundle_course_ids', [course.id]).eq('published', true).returns<Course[]>(),
  ]);
  // a csomag tartalma a bundle_course_ids sorrendjében (ajánlott sorrend)
  const modules = withStartAll(bundleItems).sort((a, b) => course.bundle_course_ids.indexOf(a.id) - course.bundle_course_ids.indexOf(b.id));
  // Letölthető csomag (ingyenes anyag / zsebkurzus): a szülő tanfolyam és a letöltési link (az RLS csak jogosultnak adja ki).
  // Tanfolyamnál: a hozzá tartozó ingyenes anyagok és zsebkurzusok.
  const isPocket = !!course.pocket_for;
  // Ingyenes anyag fiók nélkül: aki megadta az e-mail-címét (aláírt süti), annak a szerver adja ki az anyagot.
  const leadOk =
    isPocket && course.price_huf === 0 && !course.coming_soon && !user &&
    verifyLead(courseLeadKey(course.slug), (await cookies()).get(courseLeadCookie(course.slug))?.value);
  const [{ data: rawParent }, { data: rawPackages }, { data: download }, { data: guide }] = await Promise.all([
    isPocket ? supabase.from('courses').select('*').eq('id', course.pocket_for!).eq('published', true).maybeSingle<Course>() : Promise.resolve({ data: null }),
    isPocket ? Promise.resolve({ data: [] as Course[] }) : supabase.from('courses').select('*').eq('pocket_for', course.id).eq('published', true).returns<Course[]>(),
    supabase.from('course_downloads').select('url, label').eq('course_id', course.id).maybeSingle(),
    // Online tananyag (ingyenes anyag / zsebcsomag): az RLS csak belépett, jogosult felhasználónak adja ki.
    isPocket && user ? supabase.from('course_guides').select('body_md').eq('course_id', course.id).maybeSingle<{ body_md: string }>() : Promise.resolve({ data: null }),
  ]);
  let guideMd = guide?.body_md ?? null;
  let downloadRow = download;
  if (leadOk) {
    const admin = createAdminClient();
    const [{ data: g }, { data: d }] = await Promise.all([
      admin.from('course_guides').select('body_md').eq('course_id', course.id).maybeSingle<{ body_md: string }>(),
      admin.from('course_downloads').select('url, label').eq('course_id', course.id).maybeSingle(),
    ]);
    guideMd = g?.body_md ?? null;
    downloadRow = d;
  }
  const guideBlocks = guideMd ? parseGuide(guideMd) : null;
  const outline = guideBlocks ? guideOutline(guideBlocks) : [];
  const related = rawParent ? withStart(rawParent) : null;
  const packages = withStartAll(rawPackages).sort(byPackageOrder);
  // „Amire még szükséged lehet” (lib/related.ts): a saját csomagjai fent külön szerepelnek
  const extras = await loadRelatedExtras(supabase, course, packages.map((p) => p.id));
  const isFree = course.price_huf === 0;
  const { data: waitRow } = user
    ? await supabase.from('course_waitlist').select('id').eq('course_id', course.id).eq('user_id', user.id).maybeSingle()
    : { data: null };
  const bundle = withStartAll(bundlesWithThis)[0] ?? null;
  const dl = downloadRow;
  const list = lessons ?? [];
  const hasAccess = (!!user && courseAccessible(course, access, profile?.is_admin)) || leadOk;
  // Ingyenes anyag megnyitása = felvétel a Saját tanulásba (így az adminban is látszik, ki mit olvasott).
  if (user && isFree && isPocket && guideBlocks && !access.enrolled.has(course.id)) {
    await supabase.from('enrollments').insert({ user_id: user.id, course_id: course.id, source: 'free', amount_huf: 0 });
    access.enrolled.add(course.id);
  }
  const loginHref = `/belepes?next=${encodeURIComponent(`/kurzusok/${course.slug}`)}`;
  // Vélemény: aki belépve hozzáfér a (már elérhető) kurzushoz, az értékelheti – a meglévőt módosíthatja.
  const canReview = !!user && hasAccess && !leadOk && !course.coming_soon;
  const { data: myReview } = canReview
    ? await supabase.from('testimonials').select('rating, body, display_name, business, status').eq('course_id', course.id).eq('user_id', user!.id).maybeSingle()
    : { data: null };
  const done = list.filter((l) => access.completed.has(l.id)).length;
  const next = list.find((l) => !access.completed.has(l.id)) ?? list[0];
  // Videó-előnézet: az RLS csak a jogosultnak (vagy az ingyenes előzetesnél) adja ki a YouTube-azonosítót.
  const { data: videoRows } = list.length
    ? await supabase.from('lesson_videos').select('lesson_id, youtube_id').in('lesson_id', list.map((l) => l.id))
    : { data: [] as { lesson_id: string; youtube_id: string }[] };
  const thumbs = new Map((videoRows ?? []).map((v) => [v.lesson_id as string, youTubeThumb(v.youtube_id as string)]));
  // Akinek nincs hozzáférése, az is lássa a borítóképet – a saját végpontunkon át, azonosító nélkül.
  const locked = list.filter((l) => !thumbs.has(l.id)).map((l) => l.id);
  for (const id of await lessonsWithVideo(locked)) thumbs.set(id, videoThumbUrl(id));
  const featured = list.length ? (hasAccess ? next : list.find((l) => l.is_preview && !course.coming_soon) ?? list[0]) : null;
  const totalMin = list.reduce((s, l) => s + (l.duration_min ?? 0), 0);
  const faq = courseFaq(course);
  // Kiemelőszín: a PolySuli-anyagok (szintes tanfolyam, zsebcsomag, ingyenes anyag) zöldek, a többi korall.
  const lime = !!course.academy_level || isPocket;
  const promo = course.slug === FOUNDATION_SLUG && existsSync(path.join(process.cwd(), 'public', PROMO_VIDEO.src)) ? PROMO_VIDEO : null;

  return (
    <>
    <div className={`cp cp-top${lime ? ' acc-lime' : ''}`}>
      <section className="card cp-hero hero-full">
        <span className="cp-hero-glow" aria-hidden="true" />
        <SiteNav dark />
        <div className="cp-hero-grid">
          <div className="stack" style={{ '--gap': '18px' } as React.CSSProperties}>
            <div className="row cp-meta">
              {course.academy_level
                ? <Link href={`${ACADEMY.path}#szint-${course.academy_level}`} className="cp-back">← {ACADEMY.name}</Link>
                : <Link href="/kurzusok" className="cp-back">← Tudástár</Link>}
              <span className="cp-tag">{course.tool} · {course.level}{course.academy_level ? ` · ${course.academy_level}. szint` : ''}</span>
            </div>
            <h1 className="h1 cp-title">{courseHeading(course)}</h1>
            {course.subtitle && <p className="lead cp-sub">{course.subtitle}</p>}
            {course.teaser && <p className="cp-teaser">{course.teaser}</p>}
            <div className="row cp-pills">
              <span className="cp-pill">{isPocket ? (isFree ? 'Ingyenes online anyag' : 'Letölthető csomag') : isBundle ? `${modules.length} modul` : `${list.length} lecke`}</span>
              {totalMin > 0 && <span className="cp-pill">{totalMin} perc videó</span>}
              {hasAccess && list.length > 0 && <span className="cp-pill on">{done}/{list.length} kész</span>}
            </div>
          </div>
          {promo
            ? <PsHeroVideo src={promo.src} poster={promo.poster} />
            : <div className="cp-cover"><CourseCover course={course} badge={course.academy_level ? ACADEMY.badge : undefined} /></div>}
        </div>
      </section>
    </div>
    <div className={`page cp${lime ? ' acc-lime' : ''}`}>
      <PixelEvent event="ViewContent" params={{ content_ids: [course.slug], content_name: course.title, content_type: 'product', value: course.price_huf ?? 0, currency: 'HUF' }} />
      {sp.megszakitva && <div className="notice">A fizetés megszakadt – semmit nem terheltünk. Bármikor újrapróbálhatod.</div>}
      {sp.ertesites === 'ok' && <div className="notice ok">Köszönöm! Feliratkoztál – e-mailben szólok, amint elérhető a kurzus.</div>}
      {sp.ertesites === 'email' && <div className="notice err">Kérlek, adj meg egy érvényes e-mail címet.</div>}
      {sp.ertesites === 'hozzajarulas' && <div className="notice err">A feliratkozáshoz pipáld be a hozzájárulást.</div>}
      {sp.ertesites === 'hiba' && <div className="notice err">Nem sikerült a feliratkozás, próbáld újra.</div>}
      {/* Mobil: tapadó fülek a kurzusoldal részeihez */}
      <nav className="m-tabs" aria-label="A kurzusoldal részei">
        {!isBundle && (list.length > 0 || !isPocket) && <a href="#tananyag">Leckék</a>}
        {course.outcome && <a href="#reszletek">Részletek</a>}
        <a href="#vasarlas">{hasAccess ? 'Anyagok' : 'Ár'}</a>
        <a href="#gyik">GYIK</a>
      </nav>

      <div className="layout-sidebar">
        <section className="card stack" style={{ '--gap': '20px' } as React.CSSProperties}>
          {!isBundle && (list.length > 0 || !isPocket) && (
            <div className="stack" style={{ '--gap': '14px' } as React.CSSProperties}>
              <h2 className="h3 cp-anchor" id="tananyag">Tananyag</h2>
              {list.length === 0 && <p className="muted" style={{ margin: 0 }}>A leckék hamarosan érkeznek.</p>}
              {featured && (() => {
                const open = hasAccess || (featured.is_preview && !course.coming_soon);
                const idx = list.indexOf(featured);
                const thumb = thumbs.get(featured.id);
                const started = done > 0 && !access.completed.has(featured.id);
                return (
                  <Link href={`/kurzusok/${course.slug}/${featured.id}`} className={`lesson-hero${open ? '' : ' locked'}`}>
                    <span className="lesson-hero-media">
                      {thumb
                        ? <img src={thumb} alt="" loading="eager" />
                        : <span className="lesson-hero-ph"><CourseCover course={course} /></span>}
                      <span className="lesson-hero-play" aria-hidden>{open ? '▶' : '🔒'}</span>
                      {open && featured.duration_min ? <span className="lesson-hero-dur mono">{featured.duration_min} perc</span> : null}
                    </span>
                    <span className="lesson-hero-body">
                      <span className="muted mono" style={{ fontSize: 12 }}>
                        {lessonNo(list, featured, idx)}. lecke{!hasAccess && featured.is_preview && !course.coming_soon ? ' · ingyenes előzetes' : ''}
                      </span>
                      <strong>{featured.title}</strong>
                      {featured.description && <span className="muted lesson-hero-desc">{featured.description}</span>}
                      <span className="btn sm" style={{ alignSelf: 'flex-start' }}>
                        {!open ? 'Zárolt lecke' : started ? 'Folytatom →' : access.completed.has(featured.id) ? 'Újranézem →' : 'Megnézem →'}
                      </span>
                    </span>
                  </Link>
                );
              })()}
              {list.length > 1 && (
                <ol className="lesson-list">
                  {list.map((l, i) => {
                    if (l.id === featured?.id) return null;
                    const open = hasAccess || (l.is_preview && !course.coming_soon);
                    const isDone = access.completed.has(l.id);
                    const thumb = thumbs.get(l.id);
                    return (
                      <li key={l.id}>
                        <Link href={`/kurzusok/${course.slug}/${l.id}`} className={`lesson-item${thumb ? ' has-thumb' : ''}${open ? '' : ' locked'}`}>
                          {thumb
                            ? <span className="lesson-thumb"><img src={thumb} alt="" loading="lazy" /><span className={`lesson-num${isDone ? ' done' : ''}`}>{isDone ? '✓' : lessonNo(list, l, i)}</span></span>
                            : <span className={`lesson-num${isDone ? ' done' : ''}`}>{isDone ? '✓' : lessonNo(list, l, i)}</span>}
                          <span className="stack" style={{ '--gap': '2px' } as React.CSSProperties}>
                            <strong>{l.title}</strong>
                            {l.is_preview && !hasAccess && !course.coming_soon && <span className="muted" style={{ fontSize: 13 }}>Ingyenes előzetes</span>}
                          </span>
                          <span className="muted mono" style={{ fontSize: 12 }}>{open ? (l.duration_min ? `${l.duration_min} p` : '') : '🔒'}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          )}
          {course.outcome && (
            <>
              <h2 className="h3 cp-anchor" id="reszletek">Mit tudsz majd a végére?</h2>
              <p style={{ margin: 0, fontSize: 17, lineHeight: 1.65, color: 'var(--ink-2)' }}>{course.outcome}</p>
            </>
          )}
          {course.description && course.outcome && <h2 className="h3">Miről szól?</h2>}
          {course.description && !guideBlocks && <p style={{ margin: 0, fontSize: 17, lineHeight: 1.65, color: 'var(--ink-2)', whiteSpace: 'pre-line' }}>{course.description}</p>}
          {isBundle && (
            <>
              <h2 className="h3">A csomag tartalma</h2>
              <ul className="lesson-list">
                {modules.map((m, i) => (
                  <li key={m.id}>
                    <Link href={`/kurzusok/${m.slug}`} className="lesson-item cp-module">
                      <span className="cp-pack-cover"><CourseCover course={m} /><span className={`lesson-num${access.enrolled.has(m.id) ? ' done' : ''}`}>{access.enrolled.has(m.id) ? '✓' : i + 1}</span></span>
                      <span className="stack" style={{ '--gap': '2px' } as React.CSSProperties}>
                        <strong>{m.title}</strong>
                        {m.subtitle && <span className="muted" style={{ fontSize: 13 }}>{m.subtitle}</span>}
                      </span>
                      <span className="muted mono" style={{ fontSize: 12 }}>{priceLabel(m)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {modules.some((m) => m.price_huf) && (
                <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                  Külön megvéve {formatHuf(modules.reduce((s, m) => s + (m.price_huf ?? 0), 0))} – a csomaggal {formatHuf(Math.max(0, modules.reduce((s, m) => s + (m.price_huf ?? 0), 0) - (course.price_huf ?? 0)))}-ot spórolsz.
                </p>
              )}
            </>
          )}
          {guideBlocks && (
            <div id="anyag" className="stack" style={{ '--gap': '18px' } as React.CSSProperties}>
              {outline.length > 2 && (
                <nav className="guide-toc guide-toc-inline" aria-label="Tartalom">
                  <span className="mono">Tartalom</span>
                  <ol>{outline.map((o) => <li key={o.id}><a href={`#${o.id}`}>{o.text}</a></li>)}</ol>
                </nav>
              )}
              <GuideView blocks={guideBlocks} />
            </div>
          )}
          {isPocket && !guideBlocks && !hasAccess && isFree && (
            <div id="letoltes" className="guide-locked" style={{ scrollMarginTop: 24 }}>
              <span className="mono">Ingyenes · csak egy e-mail-cím kell</span>
              <b>Add meg az e-mail-címed, és az anyag azonnal megnyílik: itt olvashatod, és le is töltheted.</b>
              <LeadMagnetForm course={course.slug} button="Kérem ingyen" />
              <span className="muted" style={{ fontSize: 13 }}>
                Van már fiókod? <Link href={loginHref} style={{ textDecoration: 'underline' }}>Lépj be</Link>, és a Saját tanulásban is megtalálod.
              </span>
            </div>
          )}
          {isPocket && !guideBlocks && !(isFree && !hasAccess) && (
            <div id="letoltes" className="ps-pocket" style={{ padding: '18px 20px' }}>
              {hasAccess && dl ? (
                <>
                  <span><b>{guideBlocks ? 'A nyomtatható lapok.' : isFree ? 'Itt az ingyenes anyagod.' : 'A csomag a tiéd.'}</b> Bármikor újra letöltheted innen.</span>
                  <DownloadLink href={dl.url} label={dl.label || 'Letöltöm a csomagot'} />
                </>
              ) : hasAccess ? (
                <span><b>Hozzáférsz.</b> Az anyag hamarosan felkerül ide – e-mailben is szólok.</span>
              ) : isFree ? (
                <span><b>Ingyenes anyag</b> · add meg az e-mail-címed, és azonnal letöltheted</span>
              ) : (
                <span><b>Letölthető csomag</b> · kész promptok és skillek, telepítési leírással</span>
              )}
            </div>
          )}
          {!isPocket && !isBundle && dl && (
            <div id="letoltes" className="ps-pocket" style={{ padding: '18px 20px' }}>
              {hasAccess ? (
                <>
                  <span><b>A kurzus anyagai.</b> Skillek, PDF-útmutató és munkalapok, bármikor újra letöltheted innen.</span>
                  <DownloadLink href={dl.url} label={dl.label || 'Letöltöm az anyagokat'} />
                </>
              ) : (
                <span><b>Letölthető anyagok is járnak hozzá</b> · kész skillek, PDF-útmutató és munkalapok</span>
              )}
            </div>
          )}
          {isPocket && related && (
            <Link href={`/kurzusok/${related.slug}`} className="lesson-item">
              <span className="lesson-num">▶</span>
              <span className="stack" style={{ '--gap': '2px' } as React.CSSProperties}>
                <strong>A teljes tanfolyam videókkal: {related.title}</strong>
                <span className="muted" style={{ fontSize: 13 }}>A teljes folyamat lépésről lépésre, videóleckékben</span>
              </span>
              <span className="muted mono" style={{ fontSize: 12 }}>{priceLabel(related)}</span>
            </Link>
          )}
          {packages.length > 0 && (
            <>
              <h2 className="h3">Ingyenes anyag és zsebkurzus</h2>
              {packages.map((p) => (
                <Link key={p.id} href={`/kurzusok/${p.slug}`} className="ps-pocket ps-pocket-link cp-pack">
                  <span className="cp-pack-cover"><CourseCover course={p} /></span>
                  <span className="stack" style={{ '--gap': '2px', flex: 1, minWidth: 0 } as React.CSSProperties}>
                    <b>{p.title.replace(/^(Zsebkurzus|Ingyenes): /, '')}</b>
                    <span className="muted" style={{ fontSize: 14 }}>{packageKind(p)} · {p.subtitle}</span>
                  </span>
                  <span className="row" style={{ '--gap': '8px' } as React.CSSProperties}>
                    <span className="ps-pocket-price">{priceLabel(p)}</span>
                    <span className="btn sm">{p.coming_soon ? 'Részletek' : p.price_huf === 0 ? 'Olvasom' : 'Megveszem'} →</span>
                  </span>
                </Link>
              ))}
            </>
          )}
          <AlapozoExtras
            items={extras}
            owned={[...access.enrolled]}
            subscribed={access.subscribed}
            intro={course.slug === FOUNDATION_SLUG ? FOUNDATION_EXTRAS_INTRO : undefined}
          />
        </section>
        <aside className="side-stack cp-anchor" id="vasarlas">
          <div className="card">
          <BuyBox
            course={course}
            loggedIn={!!user}
            hasAccess={hasAccess}
            enrolled={access.enrolled.has(course.id)}
            firstLessonHref={isPocket ? (guideBlocks ? null : dl ? '#letoltes' : null) : next ? `/kurzusok/${course.slug}/${next.id}` : isBundle && modules[0] ? `/kurzusok/${modules[0].slug}` : null}
            bundle={bundle && !access.enrolled.has(bundle.id) ? bundle : null}
            userEmail={user?.email ?? null}
            waitlisted={!!waitRow || sp.ertesites === 'ok'}
            waitlistError={
              sp.ertesites === 'email' ? 'Kérlek, adj meg egy érvényes e-mail címet.'
              : sp.ertesites === 'hozzajarulas' ? 'A feliratkozáshoz pipáld be a hozzájárulást.'
              : sp.ertesites === 'hiba' ? 'Nem sikerült a feliratkozás, próbáld újra.'
              : null
            }
          />
          {guideBlocks && dl && (
            <div style={{ marginTop: 12 }}><DownloadLink href={dl.url} label="Letöltöm PDF-ben" block hint={null} /></div>
          )}
          </div>
          {outline.length > 0 && (
            <nav className="card guide-toc guide-toc-side" aria-label="Tartalom">
              <span className="mono">Tartalom</span>
              <ol>{outline.map((o) => <li key={o.id}><a href={`#${o.id}`}>{o.text}</a></li>)}</ol>
            </nav>
          )}
        </aside>
      </div>
      {canReview && (
        <TestimonialForm
          courseId={course.id}
          slug={course.slug}
          courseTitle={course.title}
          existing={myReview}
          defaultName={profile?.full_name?.trim() || ''}
          status={sp.velemeny}
        />
      )}
      <section className="card stack" style={{ '--gap': '24px' } as React.CSSProperties}>
        <h2 className="h2 cp-anchor" id="gyik" style={{ fontSize: 'clamp(28px,3.4vw,44px)' }}>Gyakori kérdések</h2>
        <FaqList items={faq} />
      </section>
      {/* Mobil: alul ragadó ár-sáv (a menüsáv fölött) */}
      <div className="m-buybar">
        {hasAccess ? (
          <>
            <span className="m-buybar-txt"><b>{done > 0 ? `${done}/${list.length} kész` : 'A tiéd'}</b>{next ? next.title : course.title}</span>
            <Link href={isPocket ? (dl ? '#letoltes' : '#anyag') : next ? `/kurzusok/${course.slug}/${next.id}` : '#tananyag'} className="btn">{isPocket ? 'Megnyitom' : done > 0 ? 'Folytatom →' : 'Kezdem →'}</Link>
          </>
        ) : course.coming_soon ? (
          <>
            <span className="m-buybar-txt"><b>Hamarosan</b>{course.title}</span>
            <a href="#vasarlas" className="btn">Szólj, ha indul</a>
          </>
        ) : isFree ? (
          <>
            <span className="m-buybar-txt"><b>Ingyenes</b>csak egy e-mail-cím kell</span>
            <a href={isPocket ? '#letoltes' : '#vasarlas'} className="btn">Kérem ingyen</a>
          </>
        ) : (
          <>
            <span className="m-buybar-price"><PriceTag course={course} size={20} dark badge={false} /></span>
            <a href="#vasarlas" className="btn">Megveszem</a>
          </>
        )}
      </div>
      <TrailBall selector=".cp h1, .cp h2" fromMotion={false} color={lime ? 'lime' : 'coral'} />
      <JsonLd data={graph(ORGANIZATION, courseSchema(course), faqPage(faq))} />
      <ChatWidget courseSlug={course.slug} loggedIn={!!user} />
    </div>
    </>
  );
}

async function livePocketOf(slug: string): Promise<string | null> {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  try {
    return await findLivePocket(slug);
  } catch (e) {
    console.error('[kurzus] zsebkurzus-keresés', slug, e);
    return null;
  }
}

// A zsebkurzus a tanfolyam nevéből képzett „zseb-<slug>”, vagy a tanfolyamhoz kötött első fizetős zsebcsomag.
async function findLivePocket(slug: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data: parent, error } = await admin.from('courses').select('id, published').eq('slug', slug).maybeSingle();
  if (error) throw error;
  if (!parent || parent.published) return null;
  const { data: named } = await admin.from('courses').select('slug').eq('slug', `zseb-${slug}`).eq('published', true).maybeSingle();
  if (named) return named.slug as string;
  const { data: bound } = await admin
    .from('courses')
    .select('slug')
    .eq('pocket_for', parent.id)
    .eq('published', true)
    .gt('price_huf', 0)
    .order('sort_order')
    .limit(1)
    .maybeSingle();
  return (bound?.slug as string | undefined) ?? null;
}
