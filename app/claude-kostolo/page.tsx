import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { TrackLead } from '@/components/TrackLead';
import { TrailBall } from '@/components/kkv/TrailBall';
import { COMPANY, COMPANY_LEGAL_LINE } from '@/lib/company';
import { SITE_URL } from '@/lib/config';
import { FORM_TS_FIELD } from '@/lib/honeypot';
import { CLAUDE_ACCOUNT_OPTIONS, KOSTOLO, kostoloHuf, kostoloPrice } from '@/lib/kostolo';
import { kostoloSeatsLeft } from '@/lib/kostolo-seats';
import { faqPage, graph, ORGANIZATION, type Faq } from '@/lib/seo';

const TITLE = 'Claude-kóstoló – élő Claude-alapozó vállalkozóknak, pizzával';
const DESCRIPTION = `Élő, 4 órás Claude-workshop vállalkozóknak (helyszín: ${KOSTOLO.venue}): 6 fogás, 4 lecke. Délre beállított Claude-dal mész haza – cégkártya, saját projekt, 3 működő skill. ${KOSTOLO.dateLabel}, ${KOSTOLO.seats} hely. Early bird ár ${KOSTOLO.earlyUntilLabel}: ${kostoloHuf(KOSTOLO.earlyPriceHuf)}, utána ${kostoloHuf(KOSTOLO.fullPriceHuf)}, menüsorral.`;

// Keresőbe: rövidebb cím (sablonnal ≤ 60 karakter) és leírás (≤ 155); a megosztási (OG) szöveg a hosszabb marad.
const SEO_TITLE = 'Claude-kóstoló: élő workshop pizzával';
const SEO_DESCRIPTION = `Élő, 4 órás Claude-workshop vállalkozóknak pizzával (${KOSTOLO.venue}). Délre beállított Claude-dal mész haza. ${KOSTOLO.dateLabel}, ${KOSTOLO.seats} hely.`;

export const metadata: Metadata = {
  title: SEO_TITLE,
  description: SEO_DESCRIPTION,
  alternates: { canonical: '/claude-kostolo' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/claude-kostolo', siteName: 'andormarcsi.hu', locale: 'hu_HU', type: 'website' },
};

// A program négy leckéje (a nevük az olasz menü fogásaira rímel); a tényleges menüsor a MENU-ben van.
const COURSES = [
  ['9:00 · Aperitivo', 'Mi hol van?', 'Rendbe tesszük a fiókodat: mit hol találsz, melyik csomag kell neked, mire jó a Claude, és mire nem. A blokk végére megvan az első olyan kérésed, amire használható választ kapsz.'],
  ['9:50 · Antipasto', 'Megismeri a céged.', 'Megírjuk a cégkártyádat, és létrehozzuk a saját projektedet a hozott anyagaidból. Innentől nem kell minden beszélgetést azzal kezdened, hogy ki vagy és mit árulsz.'],
  ['11:10 · Primo', 'Skillek.', 'Telepítünk három kész skillt, és a saját cégeden próbáljuk ki: poszt a te hangodon, válasz egy vendégnek, havi tartalomnaptár. Közben megmutatom, mit tud a naptáradhoz és a levelezésedhez kötve.'],
  ['12:10 · Secondo', 'A heti nyűgöd.', 'Mindenki hoz egy feladatot, ami minden héten viszi az idejét. Itt megoldjuk. Körbejárok, és addig nem állunk fel, amíg a tiéd nincs kész.'],
] as const;

// A menüsor a Pizzabar konyhájától (2026-12-02): hat fogás + ital.
const MENU = [
  ['Bruschetta', 'piros és sárga koktélparadicsommal'],
  ['Padellino Margherita', 'San Marzano paradicsomszósz, mozzarella fior di latte, Grana Padano Selezione, bazsalikom'],
  ['Pinsa Mortazza', 'stracciatella, mortadella, pisztácia pesto'],
  ['Padellino Prosciutto e Porcini', 'San Marzano paradicsomszósz, mozzarella fior di latte, főtt sonka, vargánya gomba'],
  ['Tonda Ariccia', 'mozzarella fior di latte, porchetta di Ariccia, vargánya gomba, szarvasgombakrém, cacio & pepe szósz'],
  ['Desszertválogatás', 'mini olasz desszertválogatás'],
] as const;
const DRINKS = 'BWT szűrt víz (mentes vagy savas, 0,5 l) és üdítő (0,25 l), vagy egy üveg Peroni sör.';

const OUTCOMES = [
  ['Kész cégkártya', 'amiből a Claude tudja, ki vagy, mit árulsz és kinek.'],
  ['Saját Claude-projekt', 'a céged anyagaival feltöltve.'],
  ['3 működő skill', 'telepítve és kipróbálva a saját vállalkozásodon.'],
  ['Egy megoldott feladat', 'abból, ami eddig hetente vitte az idődet.'],
  ['30 napos terv', 'plusz a diák és a skillek letölthetően.'],
] as const;

const FOR_WHOM = [
  ['Neked szól', 'Kipróbáltad már, de csak kérdezgeted.', 'Fizetsz érte, néha megíratsz vele egy e-mailt, és érzed, hogy ennél sokkal többet tudna.'],
  ['Neked szól', 'Vettél kurzust, és nem csináltad végig.', 'Itt nincs mit elhalasztani: reggel leülsz, délben kész. Ott ülök melletted.'],
  ['Neked szól', 'Te viszed a marketinget és az adminisztrációt is.', 'Vendéglátós, szolgáltató, kisbolt-tulajdonos: akinek nincs külön embere posztra, levelezésre, számlákra.'],
  ['Nem neked szól', 'Már saját skilleket írsz.', 'Ez alapozó. Haladóknak a mentorprogramot vagy a vállalati oktatást ajánlom.'],
] as const;

const BRING = [
  ['Laptop', 'Töltővel. Telefonról és tabletről ez nem megy.'],
  ['Fizetős Claude-fiók', 'A Pro csomag elég. Előtte e-mailben segítek beállítani, hogy a helyszínen már ne ezzel menjen az idő.'],
  ['Három dokumentum', 'Árlista vagy szolgáltatáslista, egy bemutatkozó szöveg, és pár korábbi posztod.'],
  ['Egy heti nyűg', 'Egy feladat, amit minden héten megcsinálsz, és unod.'],
] as const;

const INCLUDED = ['4 óra élő oktatás, kis csoportban', 'Hatfogásos menü itallal', 'A diák és a 3 skill letölthetően', '30 napos terv a folytatáshoz'];

const faqFor = (price: ReturnType<typeof kostoloPrice>): Faq[] => [
  { q: 'Teljesen kezdő vagyok, jöhetek?', a: 'Igen. Nulláról indulunk: az első blokk arról szól, mi hol van, és hogyan kérj úgy, hogy használható választ kapj.' },
  { q: 'Kell fizetős Claude-fiók?', a: 'Igen, a Pro csomag elég. A workshop előtt e-mailben megírom, hogyan állítsd be, hogy a helyszínen már ne ezzel menjen az idő.' },
  { q: 'Mennyibe kerül, és mit tartalmaz az ár?', a: `Early bird áron ${KOSTOLO.earlyUntilLabel} ${price.earlyLabel}, utána ${price.fullLabel}. Az ár a 4 órás élő oktatást, a hatfogásos menüt itallal (bruschetta, két padellino, pinsa, tonda, desszertválogatás), a diákat és a skilleket tartalmazza. Végösszeg, nincs rajta ÁFA.` },
  { q: 'Hogyan fizetek, és kapok számlát?', a: 'Bankkártyával, a jelentkezés végén a Stripe biztonságos fizetési oldalán. A helyed a fizetéssel végleges. A számlát e-mailben kapod; ha cégnévre kéred, a fizetésnél add meg a cég adatait és az adószámot.' },
  { q: 'Van vegetáriánus vagy gluténmentes menü?', a: 'A jelentkezésnél írd meg az étkezési igényedet, és egyeztetem a konyhával.' },
  { q: 'Mi van, ha mégsem tudok eljönni?', a: 'A részvétel nem mondható le, és a díjat nem tudom visszatéríteni, mert a helyedet és a menüdet előre lefoglalom. A helyed viszont átruházható: küldhetsz magad helyett valakit, csak írd meg előtte a nevét és az e-mail címét.' },
  { q: 'Lesz felvétel?', a: 'Nem, ez élő alkalom. A diákat és a skilleket megkapod, és ha mélyebben tanulnál, a Claude vállalkozóknak online kurzus erre épül.' },
  { q: 'Hányan leszünk?', a: `Legfeljebb ${KOSTOLO.seats}-en, hogy a gyakorlat alatt mindenkihez odaérjek.` },
];

const MSG: Record<string, [string, string]> = {
  nev: ['err', 'Kérlek, add meg a neved.'],
  email: ['err', 'Kérlek, adj meg egy érvényes e-mail címet.'],
  hozzajarulas: ['err', 'Az elküldéshez pipáld be a hozzájárulást.'],
  aszf: ['err', 'A fizetéshez fogadd el az ÁSZF-et és a részvételi feltételeket.'],
  megszakitva: ['err', 'A fizetés megszakadt, a helyed még nincs lefoglalva. Töltsd ki újra, és próbáld meg még egyszer.'],
  hiba: ['err', `Nem sikerült elküldeni, próbáld újra – vagy írj a ${COMPANY.email} címre.`],
};

// Díszítő ételfotók a Pizzabar étlapjáról (kivágott, átlátszó hátterű képek) – szétszórva az oldalon.
const Dish = ({ name, className }: { name: string; className: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/kostolo/etel/${name}.webp`} alt="" aria-hidden="true" loading="lazy" className={`ck-dish ${className}`} />
);

const nn = (i: number) => String(i + 1).padStart(2, '0');

export default async function ClaudeKostoloPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const msg = sp.jelentkezes ? MSG[sp.jelentkezes] : null;
  const done = sp.jelentkezes === 'varolista';
  const seatsLeft = await kostoloSeatsLeft();
  const full = seatsLeft <= 0;
  const seatsText = full ? 'Megtelt · várólista' : `Még ${seatsLeft} hely`;
  const cta = full ? 'Várólistára kérek helyet' : 'Kérem a helyem';
  const price = kostoloPrice();
  const FAQ = faqFor(price);

  const event = {
    '@type': 'EducationEvent',
    '@id': `${SITE_URL}/claude-kostolo#event`,
    name: `${KOSTOLO.name} – élő Claude-alapozó vállalkozóknak`,
    description: DESCRIPTION,
    startDate: KOSTOLO.startsAt,
    endDate: KOSTOLO.endsAt,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    inLanguage: 'hu',
    maximumAttendeeCapacity: KOSTOLO.seats,
    location: { '@type': 'Place', name: KOSTOLO.venue, address: KOSTOLO.venueAddress },
    organizer: { '@id': ORGANIZATION['@id'] },
    offers: {
      '@type': 'Offer',
      price: String(price.huf),
      ...(price.early ? { priceValidUntil: KOSTOLO.earlyUntil.slice(0, 10) } : {}),
      priceCurrency: 'HUF',
      url: `${SITE_URL}/claude-kostolo`,
      availability: full ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
    },
  };

  return (
    <div className="vo ck">
      {/* ── HERO ── */}
      <section className="vo-hero">
        <header className="vo-nav">
          <Link href="/" className="vo-logo">andormarcsi<span>.</span></Link>
          <nav aria-label="Az oldal részei">
            <a href="#menu">Program</a>
            <a href="#helyszin">Helyszín és menü</a>
            <a href="#hazaviszed">Mit viszel haza</a>
            <a href="#reszletek">Részletek</a>
            <a href="#gyik">GYIK</a>
          </nav>
          <a href="#jelentkezes" className="vo-btn light sm">{cta}</a>
        </header>

        <div className="vo-hero-stage">
          <h1 className="vo-hero-title">
            <span>Claude-</span>
            <span>kóstoló.</span>
          </h1>
          <figure className="vo-hero-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ceges/marcsi-sokkezu.webp" alt="Andor Marcsi a földön ülve, sok kézzel: telefon, laptop, kávé, tablet, könyv és egy lap a feje fölött" width={900} height={1041} />
            <figcaption className="vo-sign">6 fogás, <span>4 óra.</span></figcaption>
          </figure>
          <p className="vo-hero-side left">Élő Claude-alapozó vállalkozóknak. Pizzával.</p>
          <p className="vo-hero-side right">{KOSTOLO.dateShort}, {KOSTOLO.timeLabel} · {KOSTOLO.venue}</p>
        </div>

        <div className="vo-hero-foot">
          <span className="vo-mono">{price.label} menüsorral{price.early ? ` · early bird ${KOSTOLO.earlyUntilLabel}` : ''} · <b className="ck-seats">{seatsText}</b></span>
          <a href="#jelentkezes" className="vo-btn outline">{cta}</a>
        </div>
      </section>

      {/* ── A PROBLÉMA ── */}
      <section className="vo-intro vo-wrap">
        <p className="vo-statement vo-rv">
          Fizetsz a Claude-ért, és még mindig csak kérdezgeted? Egy délelőtt alatt beállítjuk, hogy dolgozzon is.
        </p>
        <div className="vo-intro-row">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ceges/marcsi-szek.webp" alt="Andor Marcsi egy széken ül, újságot olvas" className="vo-intro-img vo-rv" width={759} height={1050} />
          <div className="vo-intro-text vo-rv">
            <p>Andor Marcsi vagyok. A saját ügynökségemben, a Polymaindnál nap mint nap Claude-dal készítünk tartalmat, kampányt és automatizációt az ügyfeleinknek. Ami ott bevált, azt hozom el egy asztalhoz.</p>
            <p>Ez nem előadás. Leülsz a laptopoddal, én megmutatom, te megcsinálod, közben pedig jönnek a fogások. Mire kihozzák a desszertet, a Claude ismeri a cégedet, a hangodat, és megcsinált egy feladatot, amit hetek óta tolsz magad előtt.</p>
            <p>{KOSTOLO.seats} hely van, mert a gyakorlat alatt mindenkihez oda akarok érni.</p>
            <a href="#jelentkezes" className="vo-btn outline dark">{cta}</a>
          </div>
        </div>
      </section>

      {/* ── A MENÜ = A PROGRAM ── */}
      <section id="menu" className="vo-section vo-wrap ck-rel">
        <Dish name="calabrese" className="ck-d-calabrese" />
        <div className="vo-head">
          <span className="vo-mono">A program · {KOSTOLO.dateShort}, érkezés {KOSTOLO.arrival}-től</span>
          <h2 className="vo-h2">Négy lecke. Hat fogás.</h2>
        </div>
        <ol className="vo-rows">
          {COURSES.map(([tag, t, d], i) => (
            <li key={tag} className="vo-row vo-rv">
              <span className="vo-num">{nn(i)}</span>
              <div className="vo-row-title">
                <span className="vo-mono acc">{tag}</span>
                <h3>{t}</h3>
              </div>
              <p>{d}</p>
            </li>
          ))}
        </ol>
        <p className="ck-note"><b>12:50 · Dolce.</b> Desszert, és megkapod a 30 napos tervedet arra, mit adj át legközelebb a Claude-nak. A fogások a leckék között érkeznek, a teljes menüt lejjebb találod.</p>
      </section>

      {/* ── HELYSZÍN ÉS MENÜ ── */}
      <section id="helyszin" className="vo-section vo-white">
        <div className="vo-wrap">
          <div className="vo-head">
            <span className="vo-mono">Helyszín és menü</span>
            <h2 className="vo-h2">Hol ülünk, mit eszünk.</h2>
          </div>
          <div className="ck-place">
            <article className="ck-place-card vo-rv">
              {KOSTOLO.venuePhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={KOSTOLO.venuePhoto} alt={`A ${KOSTOLO.venue} terme a workshophoz megterítve: hosszú asztalok, téglafal, kivetítő`} className="ck-photo" loading="lazy" />
              ) : (
                <div className="ck-photo ck-photo-empty" role="img" aria-label="Fotó helye: a helyszín">Fotó: a Pizzabar belső tere</div>
              )}
              <span className="vo-mono acc">A helyszín</span>
              <h3>{KOSTOLO.venue}</h3>
              <p>{KOSTOLO.venueAddress}</p>
              <p>{KOSTOLO.weekday} délelőtt csak a miénk a hely: kivetítő, konnektor mindenkinek, és a kemence már melegszik.</p>
              {KOSTOLO.venueOutsidePhoto && (
                <figure className="ck-outside">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={KOSTOLO.venueOutsidePhoto} alt={`A ${KOSTOLO.venue} bejárata az utcáról: piros neonfelirat a kirakat fölött`} className="ck-photo" loading="lazy" />
                  <figcaption className="vo-mono">Így találod meg · Arany János utca 9.</figcaption>
                </figure>
              )}
            </article>
            <article className="ck-place-card vo-rv">
              {KOSTOLO.menuPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={KOSTOLO.menuPhoto} alt="Pinsát vágnak ollóval a Pizzabarban: sonka, rukkola, aszalt paradicsom" className="ck-photo" loading="lazy" />
              ) : (
                <div className="ck-photo ck-spread" role="img" aria-label="Ételek a Pizzabar étlapjáról: pizzák, bruschetta és desszert">
                  <Dish name="tonda" className="ck-s-tonda" />
                  <Dish name="marinara" className="ck-s-marinara" />
                  <Dish name="bruschetta" className="ck-s-bruschetta" />
                  <Dish name="sacher" className="ck-s-sacher" />
                </div>
              )}
              <span className="vo-mono acc">A menü</span>
              <h3>Hat fogás a Pizzabar konyhájából.</h3>
              <ol className="ck-menu">
                {MENU.map(([name, note], i) => (
                  <li key={name}>
                    <span className="vo-mono">{nn(i)}</span>
                    <p><b>{name}</b> – {note}</p>
                  </li>
                ))}
              </ol>
              <p><b>Ital:</b> {DRINKS}</p>
              <p className="ck-small">A menüsor és az ital az árban van. Az étkezési igényedet a jelentkezésnél írd meg.</p>
            </article>
          </div>
        </div>
      </section>

      {/* ── MIT VISZEL HAZA ── */}
      <section id="hazaviszed" className="vo-section">
        <div className="vo-wrap vo-outcomes">
          <div className="vo-head">
            <span className="vo-mono">Amit délben hazaviszel</span>
            <h2 className="vo-h2">Nem jegyzetet. <span className="vo-acc">Beállított Claude-ot.</span></h2>
            <a href="#jelentkezes" className="vo-btn outline dark" style={{ alignSelf: 'flex-start', marginTop: 12 }}>{cta}</a>
            <Dish name="tiramisu" className="ck-d-tiramisu" />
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

      {/* ── KINEK SZÓL ── */}
      <section className="vo-section vo-wrap ck-rel">
        <Dish name="bruschetta" className="ck-d-bruschetta" />
        <div className="vo-head">
          <span className="vo-mono">Kinek szól</span>
          <h2 className="vo-h2">Ülj le, ha ez te vagy.</h2>
        </div>
        <ol className="vo-steps">
          {FOR_WHOM.map(([tag, t, d]) => (
            <li key={t} className={`vo-step vo-rv${tag.startsWith('Nem') ? ' ck-not' : ''}`}>
              <span className="vo-mono"><i className="vo-dot" />{tag}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── RÉSZLETEK ÉS ÁR ── */}
      <section id="reszletek" className="vo-section vo-dark">
        <div className="vo-wrap ck-rel">
          <Dish name="tonda" className="ck-d-tonda" />
          <Dish name="sacher" className="ck-d-sacher" />
          <div className="vo-head center">
            <span className="vo-mono">Egy délelőtt, egy ár</span>
            <h2 className="vo-h2">A részletek.</h2>
          </div>
          <div className="vo-plans ck-one">
            <article className="vo-plan featured vo-rv">
              <span className="vo-mono">{seatsText}</span>
              <h3>{KOSTOLO.name}</h3>
              <div className="vo-plan-facts">
                <span>{KOSTOLO.dateLabel}</span>
                <span>{KOSTOLO.timeLabel}</span>
                <span>{KOSTOLO.seats} hely</span>
              </div>
              <p>{KOSTOLO.venue} · {KOSTOLO.venueAddress}. Érkezés {KOSTOLO.arrival}-től.</p>
              <ul>{INCLUDED.map((it) => <li key={it}>{it}</li>)}</ul>
              <div className="vo-plan-foot">
                <div className="vo-plan-price">
                  {price.early && <span className="ck-was">{price.fullLabel}</span>}
                  <strong>{price.label}</strong>
                  {price.early && <span className="vo-mono ck-early">Early bird ár {KOSTOLO.earlyUntilLabel} · utána {price.fullLabel}</span>}
                  <span className="vo-mono">fejenként · menüsorral · végösszeg, ÁFA nélkül (AAM)</span>
                </div>
                <a href="#jelentkezes" className="vo-btn acc sm">{cta}</a>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ── IDÉZET ── */}
      <section className="vo-quote vo-wrap">
        <div className="vo-dots" aria-hidden="true"><i /><i /><i /><i /></div>
        <blockquote className="vo-rv">„Nem videóból tanulod. Ott ülök melletted.”</blockquote>
        <span className="vo-mono">Andor Marcsi · Polymaind</span>
      </section>

      {/* ── MIT HOZZ ── */}
      <section className="vo-section vo-white">
        <div className="vo-wrap ck-rel">
          <Dish name="margherita" className="ck-d-margherita" />
          <div className="vo-head">
            <span className="vo-mono">Mit hozz magaddal</span>
            <h2 className="vo-h2">Négy dolog kell.</h2>
          </div>
          <ol className="vo-steps">
            {BRING.map(([t, d], i) => (
              <li key={t} className="vo-step vo-rv">
                <span className="vo-mono"><i className="vo-dot" />{nn(i)}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── GYIK ── */}
      <section id="gyik" className="vo-section vo-wrap vo-narrow">
        <div className="vo-head">
          <span className="vo-mono">GYIK</span>
          <h2 className="vo-h2">Gyakori kérdések.</h2>
        </div>
        <div className="vo-faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}<span aria-hidden="true">+</span></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── HELYFOGLALÁS ── */}
      <section id="jelentkezes" className="vo-section vo-dark vo-cta">
        <div className="vo-wrap vo-cta-grid">
          <div className="vo-cta-left">
            <div className="vo-head">
              <span className="vo-mono">{full ? 'Várólista' : `Helyfoglalás · ${seatsText.toLowerCase()}`}</span>
              <h2 className="vo-h2">{full ? 'Megtelt.' : 'Megéheztél egy kis tudásra?'}</h2>
              <p className="vo-lead">
                {full
                  ? 'Ez az alkalom megtelt. Iratkozz fel a várólistára: ha felszabadul egy hely, vagy meghirdetem a következőt, neked szólok először.'
                  : `Töltsd ki, és a végén bankkártyával fizetsz: ${price.label}${price.early ? ` (early bird ár ${KOSTOLO.earlyUntilLabel}, utána ${price.fullLabel})` : ''}. A helyed a fizetéssel végleges, a számlát e-mailben kapod.`}
              </p>
            </div>
          </div>
          {done ? (
            <div className="vo-done" role="status">
              <span className="vo-done-mark" aria-hidden="true">✓</span>
              <h3>Fent vagy a várólistán!</h3>
              <p>Köszönöm! Ha felszabadul egy hely, vagy jön a következő alkalom, neked szólok először.</p>
              <a href="/claude-kostolo#menu" className="vo-btn outline dark sm">Vissza a programhoz</a>
              <TrackLead name={KOSTOLO.name} />
            </div>
          ) : (
            <form action="/api/kostolo" method="post" className="vo-form">
              {msg && <div className={`notice ${msg[0]} full`} role="alert">{msg[1]}</div>}
              <input type="hidden" name={FORM_TS_FIELD} value={String(Date.now())} />
              <label>Név<input name="name" required autoComplete="name" /></label>
              <label>E-mail<input name="email" type="email" required autoComplete="email" /></label>
              <label>Cég vagy vállalkozás<input name="company" autoComplete="organization" /></label>
              <label>Telefon (nem kötelező)<input name="phone" type="tel" autoComplete="tel" /></label>
              <label>Van már Claude-fiókod?
                <select name="account" defaultValue="">
                  <option value="" disabled>Válassz…</option>
                  {CLAUDE_ACCOUNT_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </label>
              <label>Étkezési igény<input name="diet" placeholder="pl. vegetáriánus, gluténmentes" /></label>
              <label className="full">Mi a heti nyűgöd? Ezt oldjuk meg a helyszínen.<textarea name="task" rows={4} /></label>
              {full ? (
                <label className="vo-check full">
                  <input type="checkbox" name="consent" required />
                  <span>Hozzájárulok, hogy a megadott elérhetőségeimen felvegyék velem a kapcsolatot a jelentkezéssel kapcsolatban. <Link href="/adatvedelem" target="_blank">Adatkezelési tájékoztató</Link></span>
                </label>
              ) : (
                <label className="vo-check full">
                  <input type="checkbox" name="aszf" required />
                  <span>Elfogadom az <Link href="/aszf" target="_blank">ÁSZF</Link>-et, megismertem az <Link href="/adatvedelem" target="_blank">Adatkezelési tájékoztatót</Link>, és tudomásul veszem, hogy a részvétel nem mondható le, de a helyem átruházható.</span>
                </label>
              )}
              <div className="full vo-form-foot">
                <button type="submit" className="vo-btn acc">{full ? cta : `Tovább a fizetéshez · ${price.label}`}</button>
                <span>{full ? 'Az adataidat csak a workshop szervezéséhez használom.' : 'A fizetés a Stripe biztonságos oldalán történik.'}</span>
              </div>
            </form>
          )}
        </div>
      </section>

      <footer className="vo-footer">
        <div className="vo-wrap vo-footer-in">
          <Link href="/" className="vo-logo">andormarcsi<span>.</span></Link>
          <nav aria-label="Lábléc">
            <Link href="/vallalati-oktatas">Vállalati AI-képzés</Link>
            <Link href="/aszf">ÁSZF</Link>
            <Link href="/adatvedelem">Adatvédelem</Link>
            <Link href="/impresszum">Impresszum</Link>
            <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            <a href={`tel:${COMPANY.phone.replace(/\s/g, '')}`}>{COMPANY.phone}</a>
          </nav>
          <Link href="/polysuli" className="vo-footer-pm">PolySuli – online kurzusok →</Link>
        </div>
        <p className="vo-wrap vo-footer-copy">© {new Date().getFullYear()} {COMPANY_LEGAL_LINE.join(' · ')} · {COMPANY.email} · {COMPANY.phone}</p>
      </footer>

      <TrailBall selector=".vo h1, .vo h2" fromMotion={false} color="coral" />
      <JsonLd data={graph(ORGANIZATION, event, faqPage(FAQ))} />
    </div>
  );
}
