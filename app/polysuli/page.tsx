import type { Metadata } from 'next';
import Link from 'next/link';
import { AcademyPyramid, AcademyQuiz, type PyramidCourse } from '@/components/AcademyQuiz';
import { CourseCover } from '@/components/CourseCover';
import { PsHeroVideo } from '@/components/PsHeroVideo';
import { TrailBall } from '@/components/kkv/TrailBall';
import { FaqList } from '@/components/FaqList';
import { JsonLd } from '@/components/JsonLd';
import { PriceTag } from '@/components/PriceTag';
import { ScrollFadeNav } from '@/components/ScrollFadeNav';
import { SiteNav } from '@/components/SiteNav';
import { getCurrentUser } from '@/lib/auth';
import { COMPANY } from '@/lib/company';
import { SUBSCRIPTION } from '@/lib/config';
import { courseAccessible, getCatalog, getUserAccess } from '@/lib/data';
import { formatHuf, priceLabel } from '@/lib/format';
import { FORM_TS_FIELD } from '@/lib/honeypot';
import { ACADEMY, ACADEMY_PRICES, ACADEMY_TOPICS, FOUNDATION_SLUG, MENTOR_TOPICS, SKILL_MODULE_SLUG, byPackageOrder, isAcademyLevel, type AcademyLevel } from '@/lib/polyakademia';
import { faqPage, graph, ORGANIZATION, type Faq } from '@/lib/seo';
import { soonLabel, type Course } from '@/lib/types';

const TITLE = 'PolySuli – kész AI-skillek vállalkozóknak';
const DESCRIPTION =
  'Online skill-anyagok vállalkozóknak, akik nem akarnak promptmérnökök lenni: kész Claude-skillek, amik a te márkádban, a te hangodon dolgoznak. 990 Ft-os zsebcsomagtól a mentorprogramig.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: ACADEMY.path },
  openGraph: { title: TITLE, description: DESCRIPTION, url: ACADEMY.path, siteName: 'andormarcsi.hu', locale: 'hu_HU', type: 'website' },
};

const LEVELS: AcademyLevel[] = [1, 2, 3];
const gap = (g: string) => ({ '--gap': g }) as React.CSSProperties;

const FOR_YOU = [
  'A heti posztolás a fogorvos és az adóbevallás között van a kedvenc programjaid listáján.',
  'Kipróbáltad már a Claude-ot, de úgy hangzott, mint egy kedves, de nagyon unott banki ügyintéző.',
  'Nem az érdekel, miért működik az AI – csak az, hogy neked működjön.',
];
const NOT_FOR_YOU = [
  'Online gurut keresel, aki Baliról mondja, hogy „csak higgy magadban”. Én Pomázról mondom: „csak telepítsd a skillt”.',
  'Azt várod, hogy az AI kitalálja helyetted, mit árulsz és kinek.',
  '40 órányi elméleti videót szeretnél a promptírásról.',
];

const FAQ: Faq[] = [
  { q: 'Mi az a PolySuli?', a: 'Online skill-anyagok vállalkozóknak: ingyenes kóstolók, 990 Ft-os zsebcsomagok és teljes skill-anyagok, amikből a saját márkádra szabott Claude-skillt építesz.' },
  { q: 'Mi az a skill?', a: 'Egy előre megírt utasításcsomag az AI-nak (például a Claude-nak), ami egy konkrét feladatot mindig ugyanabban a minőségben, a te stílusodban végez el. Olyan, mint egy recept: nem kell minden alkalommal újra kitalálni a rántottát.' },
  { q: 'Kell hozzá programozói tudás?', a: 'Nem. Ha tudsz e-mailt írni és fájlt letölteni, menni fog. Ha nem, az AI-chat a tudástárban segít.' },
  { q: 'Meg kell tanulnom promptot írni?', a: 'Nem. Ezért kapsz kész skillt: a jó skill elvégzi helyetted a promptírás nehezét.' },
  { q: 'Milyen AI-eszköz kell hozzá?', a: 'A skillek elsősorban a Claude-ra készülnek. A pontos beállítást az első anyagban lépésről lépésre megmutatom.' },
  { q: 'Élő óra lesz?', a: 'Nem, minden anyag online, saját tempóban. Élőben csak a havidíjas tagság heti Q&A-ja és a mentorprogram online konzultációs órái mennek.' },
  { q: 'Meddig érem el az anyagokat?', a: 'A megvásárolt anyagokhoz a tudástárban belépés után korlátlan ideig hozzáférsz.' },
  { q: 'Mit csináljak, ha elakadok?', a: 'Kérdezd meg a tudástár AI-chatjét. Ha ez sem elég, a tagságban heti Q&A és zárt közösség vár.' },
  { q: 'Megvehetem csak az egyik anyagot?', a: `Igen, minden skill-anyag külön is megvehető, ${formatHuf(ACADEMY_PRICES.material)}-tól. Ha egynél többet szeretnél, a Skill modul egyben (${formatHuf(ACADEMY_PRICES.module)}) jobban megéri: benne vannak a témák zsebcsomagjai is.` },
  { q: 'Mi a különbség a mentorprogram és a Polymaind szolgáltatása között?', a: 'A mentorprogramban 10 online konzultációs órán át – egy vagy legfeljebb két általad választott témakörben – együtt rakjuk össze a megoldást, és megtanulod, hogyan építsd meg magad. Az ára kizárólag ezeket az órákat tartalmazza, egyedi fejlesztést nem. A Polymaindnál megépítjük helyetted.' },
];

const TOC = [
  ['#anyagok', 'Anyagok témánként'],
  ['#kinek', 'Kinek szól'],
  ['#hogyan', 'Így működik'],
  ['#teszt', 'Hol tartasz?'],
  ['#csomagok', 'Csomagok'],
  ['#mentor', 'Mentorprogram'],
  ['#gyik', 'GYIK'],
] as const;

const DEPTHS = [
  { n: '01', price: '0 Ft', name: 'Kóstolsz', tone: 'mint', text: 'Ingyenes útmutató, prompt vagy mini skill. Csak az e-mail-címed kell: utána itt az oldalon olvasod, és PDF-ben is letöltheted.' },
  { n: '02', price: formatHuf(ACADEMY_PRICES.pocket), name: 'Kipróbálod', tone: 'amber', text: 'Zsebcsomag: egy kész skill vagy prompt-pack, egyoldalas útmutatóval. Kevesebb, mint egy kávé és egy kifli.' },
  { n: '03', price: `${formatHuf(ACADEMY_PRICES.material)}-tól`, name: 'Megépíted', tone: 'purple', text: 'Skill-anyag: online videó, munkalap, letölthető skill – a végén egy működő, a te márkádra szabott eszköz.' },
  { n: '04', price: 'Tanfolyam', name: 'Rendszert építesz', tone: 'ink', text: 'Teljes videótanfolyam egy témára: lépésről lépésre végigviszlek, a végén a vállalkozásodra beállított, kész rendszered van.' },
] as const;

const MENTOR_MSG: Record<string, [string, string]> = {
  ok: ['ok', 'Köszönöm a jelentkezést! Hamarosan keresni foglak, és egyeztetünk.'],
  nev: ['err', 'Kérlek, add meg a neved.'],
  email: ['err', 'Kérlek, adj meg egy érvényes e-mail címet.'],
  hozzajarulas: ['err', 'A jelentkezéshez pipáld be a hozzájárulást.'],
  tema: ['err', 'Kérlek, válaszd ki, melyik témakörre jelentkezel (a második témakör legyen másik, mint az első).'],
  aszf: ['err', 'A vásárláshoz fogadd el az ÁSZF-et, és pipáld be, hogy a mentorprogram az elállási határidőn belül elkezdődhet.'],
  megszakitva: ['err', 'A fizetés megszakadt – semmit nem terheltünk. A jelentkezésedet megkaptam; bármikor újrapróbálhatod.'],
  hiba: ['err', 'Nem sikerült elküldeni, próbáld újra.'],
};

const shortTitle = (t: string) => t.replace(/ Claude-dal$/, '').replace(/^(Zsebkurzus|Ingyenes): /, '');
const markOf = (c: Course): PyramidCourse['mark'] =>
  c.academy_tag === 'Itt kezdj' ? 'first' : c.skill_material ? 'new' : null;

type TopicRow = { key: string; name: string; hint?: string; free: Course[]; pocket: Course[]; material: Course | null; course: Course | null };

// Egy téma = egy sor: a szülő tanfolyamhoz tartozó ingyenes anyagok, zsebcsomagok, és maga a szülő –
// skill-anyagként (03) vagy, ha teljes tanfolyam (pl. Claude alapozó vállalkozásoknak), a 04. oszlopban.
function topicRows(courses: Course[], packages: Course[]): TopicRow[] {
  const byId = new Map(courses.map((c) => [c.id, c]));
  const parents = new Map<string, Course>();
  for (const p of packages) {
    const parent = byId.get(p.pocket_for!);
    if (parent) parents.set(parent.id, parent);
  }
  for (const c of courses) if (c.skill_material) parents.set(c.id, c);
  const order = (c: Course) => {
    const i = ACADEMY_TOPICS.findIndex((t) => t.slug === c.slug);
    return i === -1 ? ACADEMY_TOPICS.length : i;
  };
  return [...parents.values()]
    .sort((a, b) => order(a) - order(b) || a.sort_order - b.sort_order)
    .map((parent) => {
      const topic = ACADEMY_TOPICS.find((t) => t.slug === parent.slug);
      const mine = packages.filter((p) => p.pocket_for === parent.id).sort(byPackageOrder);
      return {
        key: parent.id,
        name: topic?.name ?? shortTitle(parent.title),
        hint: topic?.hint,
        free: mine.filter((p) => p.price_huf === 0),
        pocket: mine.filter((p) => p.price_huf !== 0),
        material: parent.skill_material ? parent : null,
        course: parent.skill_material ? null : parent,
      };
    });
}

export default async function PolySuliPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const { supabase, user, profile } = await getCurrentUser();
  const [catalog, access] = await Promise.all([getCatalog(supabase), getUserAccess(supabase, user?.id)]);
  const byId = new Map(catalog.courses.map((c) => [c.id, c]));
  const academy = catalog.courses.filter((c) => isAcademyLevel(c.academy_level));
  // Az első nagy csomag: Claude alapozó vállalkozásoknak (a Skill modul helyett).
  const foundation = catalog.courses.find((c) => c.slug === FOUNDATION_SLUG) ?? null;
  const foundationLessons = foundation ? catalog.stats(foundation.id).count : 0;
  const packages = catalog.pockets.filter((p) => p.pocket_for && byId.has(p.pocket_for));
  // A Skill modul (a skill-anyagok egyben) a 04. oszlopban egyetlen, a témákat összefogó cellaként jelenik meg.
  // A modulok (pl. Skill modul, Videó modul) a 04. oszlopban a témáikat összefogó cellaként jelennek meg.
  const segments = moduleSegments(topicRows(catalog.courses, packages), catalog.courses);
  const canUse = (c: Course) => !!user && courseAccessible(c, access, profile?.is_admin);
  const pyramid = Object.fromEntries(
    LEVELS.map((l) => [l, academy.filter((c) => c.academy_level === l).map((c) => ({ slug: c.slug, title: shortTitle(c.title), mark: markOf(c) }))]),
  ) as Record<AcademyLevel, PyramidCourse[]>;
  const mentorMsg = sp.mentor ? MENTOR_MSG[sp.mentor] : null;

  return (
    <>
    <div className="ps ps-top">
        {/* ── Hős: ígéret + az álló bemutatóvideó ── */}
        <section className="card dark ps-hero hero-full">
          <span className="ps-hero-glow" aria-hidden="true" />
          <SiteNav dark />
          <div className="ps-hero-grid">
            <div className="stack" style={gap('24px')}>
              <div className="ps-eyebrow lime">{ACADEMY.name} · online skill-anyagok vállalkozóknak</div>
              <h1 className="h1">
                Az AI nem fog helyetted dolgozni. <span className="ps-h1-2">De nagyon jó <span className="ps-mark">gyakornok</span> lesz belőle.</span>
              </h1>
              <p className="lead">
                Kész Claude-skillek, amik a te márkádban, a te hangodon dolgoznak. Nem kell promptmérnöknek lenned – csak végre gyorsabban kész lenni a heti tartalommal.
              </p>
              <div className="row" style={gap('12px')}>
                <a href="#teszt" className="btn ps-lime">Kitöltöm a 2 perces tesztet</a>
                <a href="#anyagok" className="btn ps-ghost">Mutasd az anyagokat →</a>
              </div>
              <p className="ps-small">Online, saját tempóban. Nincs élő óra, amiről elkéshetsz.</p>
            </div>
            <PsHeroVideo src="/video/polysuli-allo.mp4" poster="/video/polysuli-allo-poster.jpg" />
          </div>
        </section>
    </div>
    <div className="page ps">

      <ScrollFadeNav items={TOC} />

      {/* ── Anyagok témánként: mátrix ── */}
      <section id="anyagok" className="ps-section ps-anchor">
        <div className="row between" style={{ alignItems: 'flex-end' }}>
          <SectionHead eyebrow="Anyagok témánként" title="Egy téma = egy sor." />
          <span className="ps-hand" aria-hidden="true">balról jobbra egyre mélyebb ↘</span>
        </div>
        <div className="ps-mx" role="table" aria-label="Anyagok témánként és mélység szerint">
          <div className="ps-mx-row ps-mx-head" role="row">
            <span role="columnheader">Téma</span>
            <span role="columnheader" className="mint">01 · Ingyenes</span>
            <span role="columnheader" className="amber">02 · Zsebcsomag · {formatHuf(ACADEMY_PRICES.pocket)}</span>
            <span role="columnheader" className="lime">03 · Skill-anyag · {formatHuf(ACADEMY_PRICES.material)}-tól</span>
            <span role="columnheader" className="lilac">04 · Tanfolyam</span>
          </div>
          <div className="ps-mx-row first" role="row">
            <span role="rowheader" className="ps-mx-topic"><b>Hol tartasz?</b></span>
            <span role="cell" data-col="Ingyenes">
              <a href="#teszt" className="ps-mx-item">
                <b>Claude-piramis teszt</b>
                <span>6 kérdés, 2 perc</span>
                <span className="ps-more">Kitöltöm →</span>
              </a>
            </span>
            <span role="cell" data-col="Zsebcsomag" className="ps-mx-empty">—</span>
            <span role="cell" data-col="Skill-anyag" className="ps-mx-empty">—</span>
            <span role="cell" data-col="Tanfolyam" className="ps-mx-empty">—</span>
          </div>
          {segments.map((seg) =>
            seg.module ? (
              <div key={seg.module.id} className="ps-mx-group" role="rowgroup">
                {/* Egymás alatti modulok felváltva világos és sötétebb zöld hátterűek, hogy ne folyjanak egybe */}
                <span role="cell" data-col="Tanfolyam" className={`ps-mx-span${segments.filter((x) => x.module).indexOf(seg) % 2 ? ' alt' : ''}`} style={{ gridRow: `1 / span ${seg.rows.length}` }}>
                  <span className="ps-mx-span-label">Mind egyben · skill-anyagok + zsebcsomagok</span>
                  <MxItem c={seg.module} canUse={canUse} showPrice />
                  {seg.module.slug === SKILL_MODULE_SLUG && (
                    <Link href={`${ACADEMY.path}/zsebcsomagok`} className="ps-underline ps-mx-span-link">Minden zsebcsomag egy helyen →</Link>
                  )}
                </span>
                {seg.rows.map((r) => <MxRow key={r.key} r={r} canUse={canUse} inGroup />)}
              </div>
            ) : (
              <MxRow key={seg.rows[0].key} r={seg.rows[0]} canUse={canUse} />
            ),
          )}
        </div>
        <div className="row between ps-small-dark">
          <span>A „Hamarosan” anyagoknál a gomb: <b>Szólj, ha kész →</b> (e-mail értesítő).</span>
          <span className="row" style={gap('16px')}>
            <Link href={`${ACADEMY.path}/zsebcsomagok`} className="ps-underline">Minden zsebcsomag egy helyen →</Link>
            <Link href="/kurzusok" className="ps-underline">Minden anyag a tudástárban →</Link>
          </span>
        </div>
      </section>

      {/* ── Kinek szól ── */}
      <section id="kinek" className="ps-section ps-anchor">
        <SectionHead eyebrow="Kinek szól" title="Neked szól – és kinek nagyon nem." />
        <div className="ps-three">
          <div className="ps-box">
            <span className="ps-pill lime">Neked szól, ha</span>
            {FOR_YOU.map((t) => <p key={t}>{t}</p>)}
          </div>
          <div className="ps-box">
            <span className="ps-pill grey">Nem neked szól, ha</span>
            {NOT_FOR_YOU.map((t) => <p key={t}>{t}</p>)}
          </div>
          <div className="ps-box green">
            <span className="ps-pill lime">Miért hallgass rám?</span>
            <p className="ps-big">Ügynökséget vezetek (Polymaind). Éttermeknek, bároknak, webshopoknak gyártunk AI-val tartalmat, kampányt és automatizációt.</p>
            <p className="ps-soft">Amit itt tanítok, azt hétfő reggel élesben használom ügyfélmunkán.</p>
          </div>
        </div>
      </section>

      {/* ── Így működik: négy mélység ── */}
      <section id="hogyan" className="ps-section ps-anchor">
        <SectionHead eyebrow="Így működik" title="Minden témát négyféle mélységben kapsz.">
          Nem kell előre eldöntened, mennyit akarsz. Kóstolj bele ingyen, próbáld ki {formatHuf(ACADEMY_PRICES.pocket)}-ért, és ha bejön, építsd meg a sajátodat – vagy menj végig egy teljes tanfolyamon.
        </SectionHead>
        <div className="ps-three ps-four">
          {DEPTHS.map((d) => (
            <div key={d.n} className={`ps-box ps-depth ${d.tone}`}>
              <div className="row between">
                <span className="ps-depth-num">{d.n}</span>
                <span className="ps-pill tone">{d.price}</span>
              </div>
              <h3 className="h3">{d.name}</h3>
              <p>{d.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Csomagok ── */}
      <section id="csomagok" className="ps-section ps-anchor">
        <SectionHead eyebrow="Ha mindet akarod" title="Egyben olcsóbb. Három módon." />
        <div className="ps-three">
          {foundation && (
            <div className="ps-box ps-pack-card">
              <div className="row between">
                <span className="mono ps-label">Claude alapozó</span>
                {foundation.coming_soon && <span className="ps-pill grey">{soonLabel(foundation)}</span>}
              </div>
              <h3 className="h3 ps-pack-title">{foundation.title}</h3>
              <div className="ps-price"><PriceTag course={foundation} size={44} /></div>
              {foundation.subtitle && <p>{foundation.subtitle}</p>}
              <ul className="ps-arrows">
                {foundationLessons > 0 && <li>{foundationLessons} videólecke, saját tempóban</li>}
                <li>17 kész skill: szövegíró, posztoló, elemző, pénzügyes, irodavezető, recepciós</li>
                <li>Cégkártya, memória és connectorok beállítva a cégedre</li>
                <li>Munkalap, PDF-útmutató, ellenőrzőlista</li>
              </ul>
              <Link href={`/kurzusok/${foundation.slug}`} className="btn outline block ps-push">
                {canUse(foundation) ? 'Megnyitom' : foundation.coming_soon ? 'Szólj, ha indul' : `Megveszem – ${priceLabel(foundation)}`} →
              </Link>
            </div>
          )}

          <div className="ps-box ps-pack-card member">
            <span className="ps-hand ps-pack-note" aria-hidden="true">ha kérdeznél is ↓</span>
            <div className="row between">
              <span className="mono ps-label">Havidíjas tagság</span>
              {!SUBSCRIPTION.enabled && <span className="ps-pill grey">Hamarosan</span>}
            </div>
            <h3 className="h3 ps-pack-title">Minden anyag + heti Q&amp;A</h3>
            <div className="ps-price">{formatHuf(SUBSCRIPTION.priceHuf)} <small>/ hó</small></div>
            <ul className="ps-arrows">
              <li>Minden zsebcsomag és skill-anyag, amíg tag vagy</li>
              <li>Heti 1 online Q&amp;A, bármit kérdezhetsz</li>
              <li>Zárt közösség</li>
              <li>Bármikor lemondható, nincs hűségidő</li>
            </ul>
            <Link href="/elofizetes" className="btn ps-green block ps-push">
              {access.subscribed ? 'Tag vagy – a tagságod' : SUBSCRIPTION.enabled ? 'Belépek a tagságba' : 'Szólj, ha indul'} →
            </Link>
          </div>

          <div className="ps-box ps-pack-card dark">
            <div className="row between">
              <span className="mono ps-label">Mentorprogram</span>
              <span className="ps-pill lime">Jelentkezhetsz</span>
            </div>
            <h3 className="h3 ps-pack-title">10 online óra, egy vagy két választott témában</h3>
            <div className="ps-price">{formatHuf(ACADEMY_PRICES.mentor)}</div>
            <p className="ps-mentor-note">Az ár kizárólag a 10 online konzultációs órát tartalmazza – egyedi fejlesztést nem.</p>
            <p>Kiválasztasz egy vagy két témakört (legfeljebb 2×5 óra), és azt rakjuk össze együtt. Nem mi építjük meg helyetted – megtanítjuk, hogy te építsd meg.</p>
            <div className="stack ps-push" style={gap('8px')}>
              <a href="#mentor-vasarlas" className="btn ps-lime block">Megveszem – {formatHuf(ACADEMY_PRICES.mentor)} →</a>
              <a href="#mentor" className="btn ps-ghost block">Mi van benne? →</a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Mentorprogram részletek + jelentkezés ── */}
      <section id="mentor" className="ps-mentor ps-anchor">
        <div className="stack" style={gap('22px')}>
          <div className="ps-eyebrow lime">Mentorprogram · 10 online óra · {formatHuf(ACADEMY_PRICES.mentor)}</div>
          <h2 className="h2">10 online óra, legfeljebb két témakör.</h2>
          <p className="ps-mentor-lead">Nem kell mindegyik. Jelentkezéskor kiválasztod, melyik témakörrel foglalkozzunk – például folyamattérképet, ütemezett feladatokat vagy hírlevél-automatizációt rakunk össze. A 10 óra legfeljebb két témakörre bontható: 10 óra egy témára, vagy 2×5 óra két témára.</p>
          <p className="ps-mentor-note">Az ár ({formatHuf(ACADEMY_PRICES.mentor)}) kizárólag a 10 online konzultációs órát tartalmazza. Egyedi fejlesztést, testreszabott rendszer megépítését nem – arra a Polymaind ad külön ajánlatot.</p>
          <span className="mono ps-topics-label">Választható témakörök</span>
          <ol className="ps-topics">
            {MENTOR_TOPICS.map(([t, d], i) => (
              <li key={t}>
                <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                <span><b>{t}</b>{d && <small> – {d}</small>}</span>
              </li>
            ))}
          </ol>
        </div>
        <form action="/api/mentor" method="post" className="ps-mentor-form">
          <strong>Jelentkezem</strong>
          <span className="muted" style={{ fontSize: 14 }}>Válaszd ki a témakört, és írd meg pár mondatban, mivel foglalkozol – visszahívlak, és megbeszéljük, neked való-e. Nem kötelez semmire.</span>
          <input type="hidden" name={FORM_TS_FIELD} value={String(Date.now())} />
          <label className="ps-field">Neved<input className="input" name="name" required autoComplete="name" defaultValue={profile?.full_name ?? ''} /></label>
          <label className="ps-field">E-mail címed<input className="input" name="email" type="email" required autoComplete="email" defaultValue={user?.email ?? ''} /></label>
          <label className="ps-field"><span>Telefonszám <span className="muted">(nem kötelező)</span></span><input className="input" name="phone" type="tel" autoComplete="tel" /></label>
          <label className="ps-field">Melyik témakörre jelentkezel?
            <select className="input" name="topic" required defaultValue="">
              <option value="" disabled>Válassz egy témakört…</option>
              {MENTOR_TOPICS.map(([t]) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="ps-field"><span>Második témakör <span className="muted">(nem kötelező – ekkor 2×5 óra)</span></span>
            <select className="input" name="topic2" defaultValue="">
              <option value="">Nincs, maradjon 10 óra egy témára</option>
              {MENTOR_TOPICS.map(([t]) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="ps-field">Mivel foglalkozol, és mit szeretnél ebben a témában összerakni?<textarea className="textarea" name="business" style={{ minHeight: 90 }} /></label>
          <label className="check" style={{ alignItems: 'flex-start', fontSize: 13 }}>
            <input type="checkbox" name="consent" required style={{ marginTop: 3 }} />
            <span>Hozzájárulok, hogy a megadott elérhetőségeimen felvegyék velem a kapcsolatot a mentorprogrammal kapcsolatban. <Link href="/adatvedelem" target="_blank" className="ps-underline">Adatkezelési tájékoztató</Link></span>
          </label>
          {mentorMsg && <div className={`notice ${mentorMsg[0]}`}>{mentorMsg[1]}</div>}
          <button className="btn outline block" type="submit" name="intent" value="apply">Jelentkezem – előbb beszéljünk →</button>
          <div className="ps-buy" id="mentor-vasarlas">
            <span className="mono ps-label">Vagy vedd meg most · {formatHuf(ACADEMY_PRICES.mentor)}</span>
            <label className="check" style={{ alignItems: 'flex-start', fontSize: 13 }}>
              <input type="checkbox" name="aszf" style={{ marginTop: 3 }} />
              <span>Elfogadom az <Link href="/aszf" target="_blank" className="ps-underline">ÁSZF</Link>-et.</span>
            </label>
            <label className="check" style={{ alignItems: 'flex-start', fontSize: 13 }}>
              <input type="checkbox" name="service" style={{ marginTop: 3 }} />
              <span>Kifejezetten kérem, hogy a mentorprogram az elállási határidő (14 nap) lejárta előtt elkezdődhessen. Tudomásul veszem, hogy elállás esetén a már megtartott órák arányos díját meg kell fizetnem, a teljes teljesítés után pedig elállási jogomat elveszítem.</span>
            </label>
            <button className="btn ps-lime block" type="submit" name="intent" value="buy">Megveszem – {formatHuf(ACADEMY_PRICES.mentor)} →</button>
            <span className="muted" style={{ fontSize: 12 }}>Biztonságos bankkártyás fizetés a Stripe-on keresztül. Az ár kizárólag a 10 online konzultációs órát tartalmazza.</span>
          </div>
        </form>
      </section>

      {/* ── Ha inkább megcsináltatnád ── */}
      <section className="ps-agency">
        <div>
          <span className="mono ps-label">És ha inkább megcsináltatnád?</span>
          <p><b>Teljesen érthető.</b> Erre van az ügynökségem, a Polymaind: céges képzés, automatizációs audit, kész tartalom és hirdetés. Ott nem tanítunk, hanem csináljuk.</p>
        </div>
        <a href={`mailto:${COMPANY.email}?subject=${encodeURIComponent('Polymaind – megcsináltatnám')}`} className="btn">Írok a Polymaindnak →</a>
      </section>

      {/* ── GYIK ── */}
      <section id="gyik" className="ps-section ps-anchor ps-faq">
        <SectionHead eyebrow="GYIK" title="Gyakori kérdések" />
        <FaqList items={FAQ} />
      </section>

      {/* ── Záró ── */}
      <section className="ps-final">
        <h2 className="h2">A legdrágább AI az, amit kifizetsz, de nem használsz.</h2>
        <p className="lead">
          Kezdd egy zsebcsomaggal, építs meg egy skillt, és nézd meg, mennyi időd marad a héten. Ha nem jön be, {formatHuf(ACADEMY_PRICES.pocket).replace(' Ft', ' forintért')} tanultál valamit magadról.
        </p>
        <div className="row" style={gap('12px')}>
          <Link href={`${ACADEMY.path}/zsebcsomagok`} className="btn ps-green">Mutasd a zsebcsomagokat</Link>
          <a href="#teszt" className="btn outline">Előbb a teszt →</a>
        </div>
      </section>
      {/* ── A lap alján: Hol tartasz? teszt + lenyitható oktatási piramis ── */}
      <AcademyQuiz />
      <AcademyPyramid pyramid={pyramid} />

      <TrailBall selector=".ps h1, .ps h2" fromMotion={false} color="lime" />
      <JsonLd data={graph(ORGANIZATION, faqPage(FAQ))} />
    </div>
    </>
  );
}

function SectionHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="stack ps-head" style={gap('12px')}>
      <div className="eyebrow">{eyebrow}</div>
      <h2 className="h2">{title}</h2>
      {children && <p className="lead">{children}</p>}
    </div>
  );
}

// Egy mátrix-cella: a témához tartozó anyag(ok) adott mélységben – vagy egy gondolatjel, ha ott nincs semmi.
// Modulok (csomagok, pl. Skill modul, Videó modul): azok a témák, amelyek skill-anyaga benne van a modulban (és nincs saját
// tanfolyamuk), egymás alá kerülnek az első ilyen téma helyére, és a modul egyetlen összefüggő cellában fogja össze őket.
// Modul = csomag (bundle_course_ids), amely legalább két téma skill-anyagát tartalmazza; egy téma csak egy modulhoz tartozik.
type Segment = { module: Course | null; rows: TopicRow[] };
function moduleSegments(rows: TopicRow[], courses: Course[]): Segment[] {
  const owner = new Map<string, Course>();
  const modules = courses
    .filter((c) => !c.pocket_for && c.bundle_course_ids?.length)
    .sort((a, b) => a.sort_order - b.sort_order)
    .filter((m) => {
      const ids = new Set(m.bundle_course_ids);
      const mine = rows.filter((r) => r.material && !r.course && !owner.has(r.key) && ids.has(r.material.id));
      if (mine.length < 2) return false;
      for (const r of mine) owner.set(r.key, m);
      return true;
    });
  const segs: Segment[] = [];
  const done = new Set<string>();
  for (const r of rows) {
    const m = owner.get(r.key);
    if (!m) { segs.push({ module: null, rows: [r] }); continue; }
    if (done.has(m.id)) continue;
    done.add(m.id);
    segs.push({ module: m, rows: rows.filter((x) => owner.get(x.key) === m) });
  }
  return modules.length ? segs : rows.map((r) => ({ module: null, rows: [r] }));
}

function MxRow({ r, canUse, inGroup = false }: { r: TopicRow; canUse: (c: Course) => boolean; inGroup?: boolean }) {
  return (
    <div className="ps-mx-row" role="row">
      <span role="rowheader" className="ps-mx-topic">
        <b>{r.name}</b>
        {r.hint && <span>{r.hint}</span>}
      </span>
      <MxCell col="Ingyenes" items={r.free} canUse={canUse} />
      <MxCell col="Zsebcsomag" items={r.pocket} canUse={canUse} />
      <MxCell col="Skill-anyag" items={r.material ? [r.material] : []} canUse={canUse} />
      {!inGroup && <MxCell col="Tanfolyam" items={r.course ? [r.course] : []} canUse={canUse} showPrice />}
    </div>
  );
}

function MxItem({ c, canUse, showPrice = false }: { c: Course; canUse: (c: Course) => boolean; showPrice?: boolean }) {
  const owned = canUse(c);
  const free = c.price_huf === 0;
  const cta = owned ? 'Megnyitom →' : free ? 'Olvasom →' : 'Megveszem →';
  return (
    <Link href={`/kurzusok/${c.slug}`} className="ps-mx-item">
      <CourseCover course={c} />
      <b>{shortTitle(c.title)}</b>
      {c.subtitle && <span>{c.subtitle}</span>}
      {!owned && !free && c.price_huf != null && (showPrice ? <PriceTag course={c} size={20} /> : <PriceTag course={c} size={16} badge={false} />)}
      {c.coming_soon ? <span className="ps-pill grey">{soonLabel(c)}</span> : <span className="ps-pill green ps-cta">{owned ? `A tiéd · ${cta}` : cta}</span>}
    </Link>
  );
}

function MxCell({ col, items, canUse, showPrice = false }: { col: string; items: Course[]; canUse: (c: Course) => boolean; showPrice?: boolean }) {
  if (!items.length) return <span role="cell" data-col={col} className="ps-mx-empty">—</span>;
  return (
    <span role="cell" data-col={col} className="ps-mx-cell">
      {items.map((c) => <MxItem key={c.id} c={c} canUse={canUse} showPrice={showPrice} />)}
    </span>
  );
}
