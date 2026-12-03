import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { TrackLead } from '@/components/TrackLead';
import { TrailBall } from '@/components/kkv/TrailBall';
import { getCurrentUser } from '@/lib/auth';
import { COMPANY, COMPANY_LEGAL_LINE } from '@/lib/company';
import { SITE_URL } from '@/lib/config';
import { FORM_TS_FIELD } from '@/lib/honeypot';
import { faqPage, graph, ORGANIZATION, type Faq } from '@/lib/seo';
import { loadWorkshop, workshopPrice, workshopSeatsTaken, type Workshop } from '@/lib/workshops';

// Az adminban meghirdetett workshopok közös oldala (/admin/workshop/uj). A Claude-kóstolónak saját, egyedi oldala van.
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

// Vázlatot csak az admin láthat (előnézet); a nyilvánosság elől rejtve.
async function getWorkshop(slug: string) {
  const w = await loadWorkshop({ slug }, { drafts: true });
  if (!w || w.source !== 'db') return null;
  if (w.published) return { w, preview: false };
  const { profile } = await getCurrentUser();
  return profile?.is_admin ? { w, preview: true } : null;
}

const describe = (w: Workshop) => `${w.subtitle ? `${w.subtitle} ` : ''}${w.dateLabel}, ${w.timeLabel} · ${w.venue}. ${w.seats} hely.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getWorkshop((await params).slug);
  if (!found) return { title: 'Workshop' };
  const { w, preview } = found;
  const description = describe(w);
  return {
    title: `${w.name} – élő workshop`,
    description,
    alternates: { canonical: w.path },
    openGraph: { title: `${w.name} – élő workshop`, description, url: w.path, siteName: 'andormarcsi.hu', locale: 'hu_HU', type: 'website' },
    ...(preview ? { robots: { index: false, follow: false } } : {}),
  };
}

const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);
const paragraphs = (s: string) => s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
// „9:00 · Cím – leírás” → [időpont, cím, leírás]
const agendaItem = (l: string) => {
  const [tag, rest] = l.includes(' · ') ? [l.slice(0, l.indexOf(' · ')), l.slice(l.indexOf(' · ') + 3)] : ['', l];
  const dash = rest.search(/ [–-] /);
  return dash > 0 ? [tag, rest.slice(0, dash), rest.slice(dash + 3)] : [tag, rest, ''];
};
// „Laptop – töltővel” → [mit, miért]
const pair = (l: string) => {
  const dash = l.search(/ [–-] /);
  return dash > 0 ? [l.slice(0, dash), l.slice(dash + 3)] : [l, ''];
};
const nn = (i: number) => String(i + 1).padStart(2, '0');

const MSG: Record<string, [string, string]> = {
  nev: ['err', 'Kérlek, add meg a neved.'],
  email: ['err', 'Kérlek, adj meg egy érvényes e-mail címet.'],
  hozzajarulas: ['err', 'Az elküldéshez pipáld be a hozzájárulást.'],
  aszf: ['err', 'A fizetéshez fogadd el az ÁSZF-et és a részvételi feltételeket.'],
  megszakitva: ['err', 'A fizetés megszakadt, a helyed még nincs lefoglalva. Töltsd ki újra, és próbáld meg még egyszer.'],
  lezarult: ['err', 'Erre a workshopra már nem lehet jelentkezni.'],
  hiba: ['err', `Nem sikerült elküldeni, próbáld újra – vagy írj a ${COMPANY.email} címre.`],
};

export default async function WorkshopPage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const found = await getWorkshop(slug);
  if (!found) notFound();
  const { w, preview } = found;

  const msg = sp.jelentkezes ? MSG[sp.jelentkezes] : null;
  const done = sp.jelentkezes === 'varolista';
  const over = Date.parse(w.startsAt) < Date.now();
  const seatsLeft = Math.max(0, w.seats - (await workshopSeatsTaken(w.program)));
  const full = seatsLeft <= 0;
  const seatsText = over ? 'Lezajlott' : full ? 'Megtelt · várólista' : `Még ${seatsLeft} hely`;
  const cta = full ? 'Várólistára kérek helyet' : 'Kérem a helyem';
  const price = workshopPrice(w);
  const agenda = lines(w.agenda).map(agendaItem);
  const included = lines(w.included);
  const bring = lines(w.bring).map(pair);
  const intro = paragraphs(w.description);

  const FAQ: Faq[] = [
    { q: 'Mennyibe kerül?', a: price.early ? `Early bird áron ${w.earlyUntilLabel} ${price.earlyLabel}, utána ${price.fullLabel}. Végösszeg, nincs rajta ÁFA.` : `${price.fullLabel}. Végösszeg, nincs rajta ÁFA.` },
    { q: 'Hogyan fizetek, és kapok számlát?', a: 'Bankkártyával, a jelentkezés végén a Stripe biztonságos fizetési oldalán. A helyed a fizetéssel végleges. A számlát e-mailben kapod; ha cégnévre kéred, a fizetésnél add meg a cég adatait és az adószámot.' },
    { q: 'Mi van, ha mégsem tudok eljönni?', a: 'A részvétel nem mondható le, és a díjat nem tudom visszatéríteni, mert a helyedet előre lefoglalom. A helyed viszont átruházható: küldhetsz magad helyett valakit, csak írd meg előtte a nevét és az e-mail címét.' },
    { q: 'Lesz felvétel?', a: 'Nem, ez élő alkalom, személyes részvétellel.' },
    { q: 'Hányan leszünk?', a: `Legfeljebb ${w.seats}-en.` },
  ];

  const event = {
    '@type': 'EducationEvent',
    '@id': `${SITE_URL}${w.path}#event`,
    name: w.name,
    description: describe(w),
    startDate: w.startsAt,
    endDate: w.endsAt,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    inLanguage: 'hu',
    maximumAttendeeCapacity: w.seats,
    location: { '@type': 'Place', name: w.venue, ...(w.venueAddress ? { address: w.venueAddress } : {}) },
    organizer: { '@id': ORGANIZATION['@id'] },
    offers: {
      '@type': 'Offer',
      price: String(price.huf),
      ...(price.early && w.earlyUntil ? { priceValidUntil: w.earlyUntil.slice(0, 10) } : {}),
      priceCurrency: 'HUF',
      url: `${SITE_URL}${w.path}`,
      availability: full ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
    },
  };

  return (
    <div className="vo ck">
      {preview && <div className="ws-preview">Előnézet – ez a workshop még vázlat, csak te látod. Az adminban a „Megjelenik az oldalon” pipával teheted élővé.</div>}

      {/* ── HERO ── */}
      <section className="vo-hero">
        <header className="vo-nav">
          <Link href="/" className="vo-logo">andormarcsi<span>.</span></Link>
          <nav aria-label="Az oldal részei">
            {agenda.length > 0 && <a href="#program">Program</a>}
            <a href="#reszletek">Részletek</a>
            <a href="#gyik">GYIK</a>
          </nav>
          {!over && <a href="#jelentkezes" className="vo-btn light sm">{cta}</a>}
        </header>

        <div className="vo-hero-stage">
          <h1 className="vo-hero-title ws-hero-title"><span>{w.name}</span></h1>
          <figure className="vo-hero-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ceges/marcsi-sokkezu.webp" alt="Andor Marcsi a földön ülve, sok kézzel: telefon, laptop, kávé, tablet, könyv és egy lap a feje fölött" width={900} height={1041} />
          </figure>
          {w.subtitle && <p className="vo-hero-side left">{w.subtitle}</p>}
          <p className="vo-hero-side right">{w.dateLabel}, {w.timeLabel} · {w.venue}</p>
        </div>

        <div className="vo-hero-foot">
          <span className="vo-mono">{price.label}{price.early ? ` · early bird ${w.earlyUntilLabel}` : ''} · <b className="ck-seats">{seatsText}</b></span>
          {!over && <a href="#jelentkezes" className="vo-btn outline">{cta}</a>}
        </div>
      </section>

      {/* ── BEMUTATKOZÁS ── */}
      {intro.length > 0 && (
        <section className="vo-intro vo-wrap">
          <div className="vo-intro-row">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ceges/marcsi-szek.webp" alt="Andor Marcsi egy széken ül, újságot olvas" className="vo-intro-img vo-rv" width={759} height={1050} />
            <div className="vo-intro-text vo-rv">
              {intro.map((p, i) => <p key={i}>{p}</p>)}
              {!over && <a href="#jelentkezes" className="vo-btn outline dark">{cta}</a>}
            </div>
          </div>
        </section>
      )}

      {/* ── PROGRAM ── */}
      {agenda.length > 0 && (
        <section id="program" className="vo-section vo-wrap">
          <div className="vo-head">
            <span className="vo-mono">A program · {w.dateLabel}{w.arrival ? `, érkezés: ${w.arrival}` : ''}</span>
            <h2 className="vo-h2">Így telik a nap.</h2>
          </div>
          <ol className="vo-rows">
            {agenda.map(([tag, t, d], i) => (
              <li key={i} className="vo-row vo-rv">
                <span className="vo-num">{nn(i)}</span>
                <div className="vo-row-title">
                  {tag && <span className="vo-mono acc">{tag}</span>}
                  <h3>{t}</h3>
                </div>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* ── RÉSZLETEK ÉS ÁR ── */}
      <section id="reszletek" className="vo-section vo-dark">
        <div className="vo-wrap">
          <div className="vo-head center">
            <span className="vo-mono">Egy alkalom, egy ár</span>
            <h2 className="vo-h2">A részletek.</h2>
          </div>
          <div className="vo-plans ck-one">
            <article className="vo-plan featured vo-rv">
              <span className="vo-mono">{seatsText}</span>
              <h3>{w.name}</h3>
              <div className="vo-plan-facts">
                <span>{w.dateLabel}</span>
                <span>{w.timeLabel}</span>
                <span>{w.seats} hely</span>
              </div>
              <p>{w.venue}{w.venueAddress ? ` · ${w.venueAddress}` : ''}.{w.arrival ? ` Érkezés: ${w.arrival}.` : ''}</p>
              {included.length > 0 && <ul>{included.map((it) => <li key={it}>{it}</li>)}</ul>}
              <div className="vo-plan-foot">
                <div className="vo-plan-price">
                  {price.early && <span className="ck-was">{price.fullLabel}</span>}
                  <strong>{price.label}</strong>
                  {price.early && <span className="vo-mono ck-early">Early bird ár {w.earlyUntilLabel} · utána {price.fullLabel}</span>}
                  <span className="vo-mono">fejenként · végösszeg, ÁFA nélkül (AAM)</span>
                </div>
                {!over && <a href="#jelentkezes" className="vo-btn acc sm">{cta}</a>}
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ── MIT HOZZ ── */}
      {bring.length > 0 && (
        <section className="vo-section vo-white">
          <div className="vo-wrap">
            <div className="vo-head">
              <span className="vo-mono">Mit hozz magaddal</span>
              <h2 className="vo-h2">{bring.length === 1 ? 'Egy dolog kell.' : 'Ezekre lesz szükséged.'}</h2>
            </div>
            <ol className="vo-steps">
              {bring.map(([t, d], i) => (
                <li key={i} className="vo-step vo-rv">
                  <span className="vo-mono"><i className="vo-dot" />{nn(i)}</span>
                  <h3>{t}</h3>
                  {d && <p>{d}</p>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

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
              <span className="vo-mono">{over ? 'Lezajlott' : full ? 'Várólista' : `Helyfoglalás · ${seatsText.toLowerCase()}`}</span>
              <h2 className="vo-h2">{over ? 'Ez az alkalom lezajlott.' : full ? 'Megtelt.' : 'Foglald le a helyed.'}</h2>
              <p className="vo-lead">
                {over
                  ? 'Ha szeretnél értesítést a következő alkalomról, iratkozz fel a hírlevélre, vagy írj nekem.'
                  : full
                  ? 'Ez az alkalom megtelt. Iratkozz fel a várólistára: ha felszabadul egy hely, vagy meghirdetem a következőt, neked szólok először.'
                  : `Töltsd ki, és a végén bankkártyával fizetsz: ${price.label}${price.early ? ` (early bird ár ${w.earlyUntilLabel}, utána ${price.fullLabel})` : ''}. A helyed a fizetéssel végleges, a számlát e-mailben kapod.`}
              </p>
            </div>
          </div>
          {over ? (
            <div className="vo-done" role="status">
              <h3>Köszönöm az érdeklődést!</h3>
              <p>Írj a <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> címre, és szólok, amikor újra meghirdetem.</p>
            </div>
          ) : done ? (
            <div className="vo-done" role="status">
              <span className="vo-done-mark" aria-hidden="true">✓</span>
              <h3>Fent vagy a várólistán!</h3>
              <p>Köszönöm! Ha felszabadul egy hely, vagy jön a következő alkalom, neked szólok először.</p>
              <a href={`${w.path}#reszletek`} className="vo-btn outline dark sm">Vissza a részletekhez</a>
              <TrackLead name={w.name} />
            </div>
          ) : (
            <form action={`/api/workshop/${w.slug}`} method="post" className="vo-form">
              {msg && <div className={`notice ${msg[0]} full`} role="alert">{msg[1]}</div>}
              <input type="hidden" name={FORM_TS_FIELD} value={String(Date.now())} />
              <label>Név<input name="name" required autoComplete="name" /></label>
              <label>E-mail<input name="email" type="email" required autoComplete="email" /></label>
              <label>Cég vagy vállalkozás<input name="company" autoComplete="organization" /></label>
              <label>Telefon (nem kötelező)<input name="phone" type="tel" autoComplete="tel" /></label>
              <label className="full">Étkezési igény (nem kötelező)<input name="diet" placeholder="pl. vegetáriánus, gluténmentes" /></label>
              <label className="full">Kérdés, megjegyzés (nem kötelező)<textarea name="note" rows={3} /></label>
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
      {!preview && <JsonLd data={graph(ORGANIZATION, event, faqPage(FAQ))} />}
    </div>
  );
}
