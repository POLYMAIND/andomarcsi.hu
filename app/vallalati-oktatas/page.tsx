import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { TrailBall } from '@/components/kkv/TrailBall';
import { COMPANY_PROGRAMS, TEAM_SIZES } from '@/lib/ceges';
import { COMPANY, COMPANY_LEGAL_LINE } from '@/lib/company';
import { FORM_TS_FIELD } from '@/lib/honeypot';
import { companyTrainingSchema, faqPage, graph, ORGANIZATION, PERSON, type Faq } from '@/lib/seo';

const TITLE = 'Vállalati AI-képzés: beklódosítjuk a céged';
const DESCRIPTION =
  'Gyakorlati Claude-oktatás céges csapatoknak, a saját feladataitokon. Belső AI-szabályzat, közös promptkönyvtár, beállított céges projektek. Online vagy nálatok.';

// Keresőbe: cím ≤ 60, leírás ≤ 155 karakter. Fő kifejezés: „vállalati AI-képzés”, „AI-képzés cégeknek”, „Claude-oktatás”.
const SEO_TITLE = 'Vállalati AI-képzés cégeknek Claude-dal | Andor Marcsi';
const SEO_DESCRIPTION = 'AI-képzés céges csapatoknak a saját feladataitokon, Claude-dal. 1 napos workshop 1–15 főnek 245 000 Ft-ért vagy teljes bevezetés, online vagy nálatok.';

const OG_IMAGE = { url: '/ceges/vallalati-ai-kepzes.jpg', width: 1200, height: 630, alt: 'Vállalati AI-képzés Claude-dal – Andor Marcsi' };

export const metadata: Metadata = {
  title: { absolute: SEO_TITLE },
  description: SEO_DESCRIPTION,
  alternates: { canonical: '/vallalati-oktatas' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/vallalati-oktatas', siteName: 'andormarcsi.hu', locale: 'hu_HU', type: 'website', images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [OG_IMAGE.url] },
};

// Munkakörönkénti példák: erre keresnek a cégek (marketing, értékesítés, HR…), és ebből derül ki, mire jó a képzés.
const ROLES = [
  ['Marketing', 'Posztok, hírlevelek és kampányszövegek a cég saját hangján, egy közös márkaleírásból.'],
  ['Értékesítés', 'Ajánlatok előkészítése, megbeszélések összefoglalása, utánkövető e-mailek.'],
  ['Ügyfélszolgálat', 'Választervezetek a gyakori kérdésekre. Küldés előtt mindig ember nézi át.'],
  ['HR', 'Álláshirdetések, betanítási anyagok, belső tájékoztatók.'],
  ['Pénzügy és adminisztráció', 'Táblázatok értelmezése, riportok szövege, szerződések kivonatolása.'],
  ['Vezetés', 'Döntés-előkészítés, hosszú anyagok kivonata, belső szabályzatok.'],
] as const;

const QUESTIONS = [
  ['Adatbiztonság', 'Hová kerülnek az adataink?', 'Átnézzük, milyen céges fiókot és beállításokat használjatok, mit szabad és mit nem szabad bemásolni, és hogyan kezeljétek az ügyfél- és személyes adatokat. A végén belső AI-használati szabályzatot kaptok.'],
  ['Hatékonyság', 'Megéri ez nekünk?', 'Előtte felmérjük, mely feladatok viszik el a legtöbb időt. Ezekre építjük a képzést, és utána közösen megnézzük, mennyit nyertetek rajta.'],
  ['Megbízhatóság', 'Mi van, ha hibázik?', 'Megtanítjuk ellenőrizni: hol kell forrást kérni, mikor kell emberi jóváhagyás, és hogyan épül be mindez a meglévő folyamataitokba.'],
  ['Bevezetés', 'Tényleg használni fogják?', 'Nem egy lelkes kolléga, hanem az egész csapat. Szerepkörönkénti példák, közös promptkönyvtár, és egy belső felelős, aki a képzés után is viszi tovább.'],
] as const;

const STEPS = [
  ['Felmérés', 'Beszélgetés a vezetővel és rövid kérdőív a csapatnak: hol megy el az idő, milyen adatokkal dolgoztok.'],
  ['Workshop', 'A saját anyagaitokon dolgozunk, nem kitalált példákon. Mindenki a saját feladatával megy haza.'],
  ['Bevezetés', 'Beállított céges projektek, közös promptkönyvtár és belső szabályzat – hogy ne a lelkesedésen múljon.'],
  ['Utánkövetés', 'Kérdések a bevezetés után, és közös mérés: mi működik, mit érdemes még átadni Claude-nak.'],
] as const;

// Két ajánlat: egynapos céges workshop és a bevezetési program (4 órás blokkokban, heti 1–2 alkalommal).
const OFFERS = [
  {
    id: 'workshop',
    tag: 'Egy nap',
    name: 'Céges workshop',
    facts: ['1 nap · 8 óra intenzív', '1–15 fő', 'online vagy nálatok'],
    price: '245 000 Ft',
    priceHuf: 245000,
    hourly: false,
    priceNote: 'bruttó · egy nap, létszámtól függetlenül (1–15 fő)',
    text: '8 órás intenzív nap az egész csapatnak egyszerre: biztonságos használat, alap munkamódszer – és a nap végére mindenki megold egy saját, valódi feladatot Claude-dal.',
    items: ['Adatkezelési alapszabályok', 'Gyakorlás a saját anyagaitokon', 'Mindenki a saját feladatával megy haza'],
    featured: false,
  },
  {
    id: 'bevezetes',
    tag: 'Több alkalom · ajánlott',
    name: 'Bevezetési program',
    facts: ['4 órás blokkokban', 'heti 1–2 alkalom', 'felméréssel kezdve'],
    price: '30 000 Ft / óra',
    priceHuf: 30000,
    hourly: true,
    priceNote: 'bruttó · egy 4 órás blokk 120 000 Ft',
    text: 'A képzés mellett felépítjük azt is, amitől a csapat tényleg használni fogja. 4 órás blokkokban, heti 1–2 alkalommal haladunk – annyi blokkot foglaltok, amennyire a csapatnak szüksége van.',
    items: ['Felmérés és mérési alap', 'Kész belső AI-szabályzat', 'Közös promptkönyvtár', 'Beállított céges Claude-projektek', 'Utánkövetés és mérés'],
    featured: true,
  },
];

const OUTCOMES = [
  ['Belső AI-használati szabályzat', 'mit szabad, mit nem, és ki felel érte.'],
  ['Közös promptkönyvtár', 'a leggyakoribb feladataitokra, szerepkörönként.'],
  ['Beállított céges projektek', 'a saját dokumentumaitokkal és hangnemetekkel.'],
  ['Előtte–utána mérés', 'hogy lássátok, mennyi időt hozott vissza.'],
  ['Útmutató az új belépőknek', 'hogy a tudás a cégben maradjon.'],
] as const;

const FAQ: Faq[] = [
  { q: 'Kell hozzá informatikus vagy technikai előtudás?', a: 'Nem. A képzést úgy építjük fel, hogy az is boldoguljon, aki eddig csak e-mailt írt. A beállításoknál, ahol kell, bevonjuk a rendszergazdát is.' },
  { q: 'Miért pont Claude, és nem ChatGPT vagy Copilot?', a: 'Azért, mert a Polymaindnál mi is ezzel dolgozunk nap mint nap, és azt tanítom, amit élesben használok. A képzés Claude-ra épül, de amit a feladatok leírásáról, az ellenőrzésről és az adatkezelésről tanultok, azt más AI-eszköznél is használni fogjátok.' },
  { q: 'Tanul a Claude a céges adatainkból?', a: 'A céges csomagoknál (Team, Enterprise) az Anthropic alapból nem használja modelltanításra, amit beírtok. A személyes fiókoknál ez a beállításoktól függ, ezért az első lépések egyike, hogy rendbe tesszük, ki milyen fiókból dolgozik.' },
  { q: 'Kötelező AI-képzést tartani a munkatársaknak?', a: 'Az EU AI-rendeletének (AI Act) 4. cikke az AI-t használó cégektől is vár lépéseket a munkatársak AI-jártasságának fejlesztésére. Vizsgát vagy tanúsítványt nem ír elő. A képzés és a belső AI-szabályzat jó alap ehhez, de jogi tanácsadást nem helyettesít.' },
  { q: 'Milyen Claude-előfizetés kell hozzá?', a: 'A felmérésen a csapat mérete és az adatkezelési igények alapján javaslunk csomagot és beállításokat.' },
  { q: 'Mennyibe kerül a céges workshop?', a: 'Egy nap, 8 óra intenzív képzés bruttó 245 000 Ft – létszámtól függetlenül, 1–15 fős csapatnak. Online vagy nálatok.' },
  { q: 'Online vagy személyesen?', a: 'Mindkettő működik: az órák lehetnek online vagy nálatok.' },
  { q: 'Át lehet tenni egy időpontot?', a: 'Igen: a workshop napja vagy egy bevezetési blokk legkésőbb 48 órával előtte díjmentesen áthelyezhető. Lemondani nem lehet, csak áthelyezni; 48 órán belül az alkalom megtartottnak számít.' },
  { q: 'Hány alkalom kell a bevezetéshez?', a: 'A bevezetés 4 órás blokkokban, heti 1–2 alkalommal megy. Az ára bruttó 30 000 Ft óránként, vagyis egy 4 órás blokk bruttó 120 000 Ft. A felmérésen javaslunk egy számot, de annyi blokkot foglaltok, amennyire a csapatnak szüksége van – nincs hosszú távú elköteleződés.' },
  { q: 'Mennyi idő, amíg látszik az eredmény?', a: 'A workshopon mindenki egy saját, valódi feladattal dolgozik, így az első eredmény már aznap megvan. A mérést a bevezetés után közösen nézzük meg.' },
];

const MSG: Record<string, [string, string]> = {
  ok: ['ok', 'Köszönöm a jelentkezést! Hamarosan keresni foglak, és egyeztetjük az időpontot.'],
  program: ['err', 'Kérlek, válaszd ki, melyik programra jelentkezel.'],
  nev: ['err', 'Kérlek, add meg a neved.'],
  email: ['err', 'Kérlek, adj meg egy érvényes e-mail címet.'],
  hozzajarulas: ['err', 'Az elküldéshez pipáld be a hozzájárulást.'],
  hiba: ['err', 'Nem sikerült elküldeni, próbáld újra – vagy írj a hello@andormarcsi.hu címre.'],
};

const nn = (i: number) => String(i + 1).padStart(2, '0');

export default async function CompanyTrainingPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const msg = sp.jelentkezes ? MSG[sp.jelentkezes] : null;
  const preProgram = COMPANY_PROGRAMS.some((p) => p.id === sp.program) ? sp.program! : '';

  return (
    <div className="vo">
      {/* ── HERO ── */}
      <section className="vo-hero">
        <header className="vo-nav">
          <Link href="/" className="vo-logo">andormarcsi<span>.</span></Link>
          <nav aria-label="Az oldal részei">
            <a href="#kerdesek">Adatbiztonság</a>
            <a href="#folyamat">Hogyan dolgozunk</a>
            <a href="#programok">Programok</a>
            <a href="#gyik">GYIK</a>
          </nav>
          <a href="#jelentkezes" className="vo-btn light sm">Jelentkezem</a>
        </header>

        <div className="vo-hero-stage">
          <h1 className="vo-hero-title">
            <span className="vo-hero-kicker">Vállalati AI-képzés</span>{' '}
            <span>Claude a</span>{' '}
            <span>csapatodban.</span>
          </h1>
          <figure className="vo-hero-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ceges/marcsi-sokkezu.webp" alt="Andor Marcsi a földön ülve, sok kézzel: telefon, laptop, kávé, tablet, könyv és egy üres lap – egyszerre minden" width={900} height={1041} fetchPriority="high" />
            {/* A feje fölé tartott lapra írt kérdés (HTML, hogy minden méretben éles maradjon) */}
            <figcaption className="vo-sign">Mit adjunk át <span>Claude-nak?</span></figcaption>
          </figure>
          <p className="vo-hero-side left">Biztonságosan, mérhetően, a saját folyamataitokon.</p>
          <p className="vo-hero-side right">Gyakorlati Claude-képzés céges csapatoknak.</p>
        </div>

        <div className="vo-hero-foot">
          <span className="vo-mono">Andor Marcsi · online vagy nálatok</span>
          <a href="#programok" className="vo-btn outline">Jelentkezem</a>
        </div>
      </section>

      {/* ── BEMUTATKOZÁS ── */}
      <section className="vo-intro vo-wrap">
        <p className="vo-statement vo-rv">
          Andor Marcsi vagyok. A saját ügynökségemmel, a Polymainddal cégeknek építünk Claude-dal működő folyamatokat – és azt tanítom meg a csapatodnak, ami nálunk bevált.
        </p>
        <div className="vo-intro-row">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ceges/marcsi-szek.webp" alt="Andor Marcsi, a vállalati AI-képzés oktatója egy széken ül, újságot olvas" className="vo-intro-img vo-rv" width={759} height={1050} loading="lazy" />
          <div className="vo-intro-text vo-rv">
            <p>A Polymaind a saját ügynökségem: nap mint nap ügyfeleknek építünk Claude-dal tartalmat, kampányt és automatizációt. Amit ott élesben bevált, azt hozom el hozzátok.</p>
            <p>Nem elméletet adok le, hanem a ti feladataitokon mutatom meg, mit érdemes átadni a gépnek, és mit nem: ajánlat, ügyfélkommunikáció, riport, belső dokumentáció.</p>
            <p>Marketinges háttérrel, a legfrissebb tudással, valós céges környezetben tesztelve – olyan nyelven, amit a csapat minden tagja ért.</p>
            <a href="#programok" className="vo-btn outline dark">Programok</a>
          </div>
        </div>
      </section>

      {/* ── BEKLÓDOSÍTJUK A CÉGED: mire jó, munkakörönként ── */}
      <section id="mire-jo" className="vo-section vo-white">
        <div className="vo-wrap">
          <div className="vo-head">
            <span className="vo-mono">AI-képzés cégeknek, munkakörökre szabva</span>
            <h2 className="vo-h2">Beklódosítjuk <span className="vo-acc">a céged.</span></h2>
            <p className="vo-text">AI-eszközt ma már bárki elő tud fizetni. A legtöbb cég ott akad el, hogy ki, mire és milyen szabályok szerint használja. A képzésen ezt rakjuk össze veletek, a saját munkátokon.</p>
          </div>
          <ul className="vo-steps vo-roles">
            {ROLES.map(([t, d]) => (
              <li key={t} className="vo-step vo-rv">
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── JOGOS KÉRDÉSEK ── */}
      <section id="kerdesek" className="vo-section vo-wrap">
        <div className="vo-head">
          <span className="vo-mono">Amit a vezetők először kérdeznek</span>
          <h2 className="vo-h2">Jogos kérdések. Konkrét válaszok.</h2>
        </div>
        <ol className="vo-rows">
          {QUESTIONS.map(([tag, q, a], i) => (
            <li key={tag} className="vo-row vo-rv">
              <span className="vo-num">{nn(i)}</span>
              <div className="vo-row-title">
                <span className="vo-mono acc">{tag}</span>
                <h3>{q}</h3>
              </div>
              <p>{a}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── HOGYAN DOLGOZUNK ── */}
      <section id="folyamat" className="vo-section vo-white">
        <div className="vo-wrap">
          <div className="vo-head">
            <span className="vo-mono">Hogyan dolgozunk</span>
            <h2 className="vo-h2">AI-bevezetés a felméréstől a napi használatig.</h2>
          </div>
          <ol className="vo-steps">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="vo-step vo-rv">
                <span className="vo-mono"><i className="vo-dot" />{nn(i)}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── KÉT AJÁNLAT ── */}
      <section id="programok" className="vo-section vo-dark">
        <div className="vo-wrap">
          <div className="vo-head center">
            <span className="vo-mono">Két út, a csapatotokhoz igazítva</span>
            <h2 className="vo-h2">Céges AI-képzések és árak.</h2>
          </div>
          <div className="vo-plans two">
            {OFFERS.map((o) => (
              <article key={o.name} className={`vo-plan vo-rv${o.featured ? ' featured' : ''}`}>
                <span className="vo-mono">{o.tag}</span>
                <h3>{o.name}</h3>
                <div className="vo-plan-facts">{o.facts.map((f) => <span key={f}>{f}</span>)}</div>
                <p>{o.text}</p>
                <ul>{o.items.map((it) => <li key={it}>{it}</li>)}</ul>
                <div className="vo-plan-foot">
                  {o.price ? (
                    <div className="vo-plan-price"><strong>{o.price}</strong><span className="vo-mono">{o.priceNote}</span></div>
                  ) : (
                    <span className="vo-mono">{o.priceNote}</span>
                  )}
                  <a href={`?program=${o.id}#jelentkezes`} className={`vo-btn ${o.featured ? 'acc' : 'outline'} sm`}>Jelentkezem</a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── IDÉZET ── */}
      <section className="vo-quote vo-wrap">
        <div className="vo-dots" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <blockquote className="vo-rv">„Nem elméletet tanítok. Működő folyamatot.”</blockquote>
        <span className="vo-mono">Andor Marcsi · Polymaind</span>
      </section>

      {/* ── AMIT A VÉGÉN KÉZBEN TARTOTOK ── */}
      <section className="vo-section vo-white">
        <div className="vo-wrap vo-outcomes">
          <div className="vo-head">
            <span className="vo-mono">Amit a végén kézben tartotok</span>
            <h2 className="vo-h2">Nem egy jó hangulatú délután. <span className="vo-acc">Működő rendszer.</span></h2>
            <a href="#jelentkezes" className="vo-btn outline dark" style={{ alignSelf: 'flex-start', marginTop: 12 }}>Jelentkezem</a>
          </div>
          <ol className="vo-out">
            {OUTCOMES.map(([t, d], i) => (
              <li key={t} className="vo-rv">
                <span className="vo-big-num">{nn(i)}</span>
                <p><b>{t}</b> – {d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── GYIK ── */}
      <section id="gyik" className="vo-section vo-wrap vo-narrow">
        <div className="vo-head">
          <span className="vo-mono">GYIK</span>
          <h2 className="vo-h2">Gyakori kérdések a céges AI-képzésről.</h2>
        </div>
        <div className="vo-faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}<span aria-hidden="true">+</span></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
        <p className="vo-text vo-more">Egyedül vállalkozol, vagy előbb te próbálnád ki? Nézd meg a <Link href="/claude-kostolo">Claude-kóstoló workshopot</Link>, a <Link href="/mentorprogram">Claude-mentorprogramot</Link> vagy a <Link href="/polysuli">PolySuli online anyagait</Link>.</p>
      </section>

      {/* ── AJÁNLATKÉRÉS ── */}
      <section id="jelentkezes" className="vo-section vo-dark vo-cta">
        <div className="vo-wrap vo-cta-grid">
          <div className="vo-cta-left">
            <div className="vo-head">
              <span className="vo-mono">Jelentkezés</span>
              <h2 className="vo-h2">Kezdjük.</h2>
              <p className="vo-lead">Válaszd ki a programot, és írd meg, mekkora a csapat és mivel dolgoztok. Visszaírok, és egyeztetjük az időpontot.</p>
            </div>
          </div>
          {sp.jelentkezes === 'ok' ? (
            <div className="vo-done" role="status">
              <span className="vo-done-mark" aria-hidden="true">✓</span>
              <h3>Megkaptam a jelentkezést!</h3>
              <p>Köszönöm! 1–2 munkanapon belül e-mailben keresni foglak, és egyeztetjük az időpontot.</p>
              <a href="/vallalati-oktatas#programok" className="vo-btn outline dark sm">Vissza a programokhoz</a>
            </div>
          ) : (
          <form action="/api/ceges" method="post" className="vo-form">
            {msg && <div className={`notice ${msg[0]} full`} role="alert">{msg[1]}</div>}
            <input type="hidden" name={FORM_TS_FIELD} value={String(Date.now())} />
            <label className="full">Melyik programra jelentkeztek?
              <select name="program" required defaultValue={preProgram}>
                <option value="" disabled>Válassz programot…</option>
                {COMPANY_PROGRAMS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </label>
            <label>Név<input name="name" required autoComplete="name" /></label>
            <label>Cég<input name="company" autoComplete="organization" /></label>
            <label>E-mail<input name="email" type="email" required autoComplete="email" /></label>
            <label>A csapat mérete
              <select name="size" defaultValue="">
                <option value="" disabled>Válassz…</option>
                {TEAM_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="full">Mire használnátok a Claude-ot, és mikor lenne jó?<textarea name="message" rows={4} /></label>
            <label className="vo-check full">
              <input type="checkbox" name="consent" required />
              <span>Hozzájárulok, hogy a megadott elérhetőségeimen felvegyék velem a kapcsolatot a jelentkezéssel kapcsolatban. <Link href="/adatvedelem" target="_blank">Adatkezelési tájékoztató</Link></span>
            </label>
            <div className="full vo-form-foot">
              <button type="submit" className="vo-btn acc">Jelentkezem</button>
              <span>Az adataidat csak a kapcsolatfelvételhez használom.</span>
            </div>
          </form>
          )}
        </div>
      </section>

      <footer className="vo-footer">
        <div className="vo-wrap vo-footer-in">
          <Link href="/" className="vo-logo">andormarcsi<span>.</span></Link>
          <nav aria-label="Lábléc">
            <Link href="/aszf">ÁSZF</Link>
            <Link href="/adatvedelem">Adatvédelem</Link>
            <Link href="/impresszum">Impresszum</Link>
            <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            <a href={`tel:${COMPANY.phone.replace(/\s/g, '')}`}>{COMPANY.phone}</a>
          </nav>
          <a href="https://polymaind.hu" className="vo-footer-pm" target="_blank" rel="noopener">Polymaind – saját ügynökségem →</a>
        </div>
        <p className="vo-wrap vo-footer-copy">© {new Date().getFullYear()} {COMPANY_LEGAL_LINE.join(' · ')} · {COMPANY.email} · {COMPANY.phone}</p>
      </footer>

      <TrailBall selector=".vo h1, .vo h2" fromMotion={false} color="coral" />
      <JsonLd data={graph(ORGANIZATION, PERSON, ...companyTrainingSchema(SEO_DESCRIPTION, OFFERS), faqPage(FAQ))} />
    </div>
  );
}
