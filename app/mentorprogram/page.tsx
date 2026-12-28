import type { Metadata } from 'next';
import Link from 'next/link';
import { FaqList } from '@/components/FaqList';
import { JsonLd } from '@/components/JsonLd';
import { SiteNav } from '@/components/SiteNav';
import { TrailBall } from '@/components/kkv/TrailBall';
import { getCurrentUser } from '@/lib/auth';
import { COMPANY } from '@/lib/company';
import { formatHuf } from '@/lib/format';
import { FORM_TS_FIELD } from '@/lib/honeypot';
import { ACADEMY_PRICES, MENTOR_TOPICS } from '@/lib/polyakademia';
import { faqPage, graph, ORGANIZATION, type Faq } from '@/lib/seo';

const TITLE = 'Mentorprogram – 10 online óra Claude-automatizációval';
const DESCRIPTION = 'Személyes online mentorprogram vállalkozóknak: 10 óra egy vagy két választott témakörben (folyamattérkép, ütemezett feladatok, hírlevél-automatizáció és más). Megtanulod, hogyan építsd meg magad.';
// Keresőbe: rövidebb cím (sablonnal ≤ 60 karakter) és leírás (≤ 155); a megosztási (OG) szöveg a hosszabb marad.
const SEO_TITLE = 'Claude-mentorprogram – 10 online óra';
const SEO_DESCRIPTION = 'Személyes online mentorprogram vállalkozóknak: 10 óra egy vagy két választott témakörben, a folyamattérképtől a hírlevél-automatizációig.';

export const metadata: Metadata = {
  title: SEO_TITLE,
  description: SEO_DESCRIPTION,
  alternates: { canonical: '/mentorprogram' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/mentorprogram', siteName: 'andormarcsi.hu', locale: 'hu_HU', type: 'website' },
};

const gap = (g: string) => ({ '--gap': g }) as React.CSSProperties;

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

const FAQ: Faq[] = [
  { q: 'Mit tartalmaz az ár?', a: `A ${formatHuf(ACADEMY_PRICES.mentor)} kizárólag a 10 online konzultációs órát tartalmazza. Egyedi fejlesztést, testreszabott rendszer megépítését nem – arra a Polymaind ad külön ajánlatot.` },
  { q: 'Hány témakört választhatok?', a: 'Egyet vagy kettőt. A 10 óra legfeljebb két témakörre bontható: 10 óra egy témára, vagy 2×5 óra két témára.' },
  { q: 'Online vagy személyesen?', a: 'Online, videóhívásban. Az időpontokat a jelentkezés vagy a vásárlás után közösen egyeztetjük.' },
  { q: 'Mi van, ha közbejön valami?', a: 'Az időpont legkésőbb 48 órával előtte díjmentesen áthelyezhető. Lemondani nem lehet, csak áthelyezni; 48 órán belül vagy meg nem jelenés esetén az óra megtartottnak számít.' },
  { q: 'Mi a különbség a mentorprogram és a Polymaind szolgáltatása között?', a: 'A mentorprogramban 10 online konzultációs órán át – egy vagy legfeljebb két általad választott témakörben – együtt rakjuk össze a megoldást, és megtanulod, hogyan építsd meg magad. Az ára kizárólag ezeket az órákat tartalmazza, egyedi fejlesztést nem. A Polymaindnál megépítjük helyetted.' },
];

export default async function MentorPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const { user, profile } = await getCurrentUser();
  const mentorMsg = sp.mentor ? MENTOR_MSG[sp.mentor] : null;

  return (
    <>
    <div className="ps ps-top">
      <section className="card dark ps-hero hero-full mp-hero">
        <span className="ps-hero-glow" aria-hidden="true" />
        <SiteNav dark />
        <div className="ps-hero-grid">
          <div className="stack" style={gap('22px')}>
            <div className="ps-eyebrow lime">Mentorprogram · személyesen, online</div>
            <h1 className="h1">10 online óra. Egy vagy két témakör. <span className="ps-h1-2">A végén <span className="ps-mark">te</span> építed meg.</span></h1>
            <p className="lead">Kiválasztod, mit rakjunk össze – folyamattérképet, ütemezett feladatokat, hírlevél-automatizációt –, és lépésről lépésre végigcsináljuk együtt, a te vállalkozásodon.</p>
            <div className="row" style={gap('12px')}>
              <a href="#mentor-vasarlas" className="btn ps-lime">Megveszem – {formatHuf(ACADEMY_PRICES.mentor)}</a>
              <a href="#mentor" className="btn ps-ghost">Előbb beszéljünk →</a>
            </div>
            <p className="ps-small">Az ár kizárólag a 10 online konzultációs órát tartalmazza – egyedi fejlesztést nem.</p>
          </div>
          <div className="mp-price-card">
            <span className="mono">Mentorprogram</span>
            <strong>{formatHuf(ACADEMY_PRICES.mentor)}</strong>
            <ul>
              <li>10 online konzultációs óra</li>
              <li>Legfeljebb 2 témakör (10 vagy 2×5 óra)</li>
              <li>A saját vállalkozásodon dolgozunk</li>
              <li>Időpont közös egyeztetéssel</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
    <div className="page ps">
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
          {sp.mentor === 'ok' ? (
            <div className="ps-mentor-form ps-done" role="status">
              <span className="ps-done-mark" aria-hidden="true">✓</span>
              <strong>Megkaptam a jelentkezést!</strong>
              <p>Köszönöm! 1–2 munkanapon belül keresni foglak, és megbeszéljük, neked való-e a mentorprogram, és mikor kezdjünk.</p>
            </div>
          ) : (
          <form action="/api/mentor" method="post" className="ps-mentor-form">
            <strong>Jelentkezem</strong>
            {mentorMsg && <div className={`notice ${mentorMsg[0]}`} role="alert">{mentorMsg[1]}</div>}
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
          )}
        </section>

        {/* ── Ha inkább megcsináltatnád ── */}
        <section className="ps-agency">
          <div>
            <span className="mono ps-label">És ha inkább megcsináltatnád?</span>
            <p><b>Teljesen érthető.</b> Erre van az ügynökségem, a Polymaind: céges képzés, automatizációs audit, kész tartalom és hirdetés. Ott nem tanítunk, hanem csináljuk.</p>
          <p>Az egész csapatot tanítanád be? Nézd meg a <Link href="/vallalati-oktatas" className="ps-underline">vállalati AI-képzést</Link>.</p>
          </div>
          <a href={`mailto:${COMPANY.email}?subject=${encodeURIComponent('Polymaind – megcsináltatnám')}`} className="btn">Írok a Polymaindnak →</a>
        </section>
      <section id="gyik" className="ps-section ps-anchor ps-faq">
        <div className="stack ps-head" style={gap('12px')}>
          <div className="eyebrow">GYIK</div>
          <h2 className="h2">Gyakori kérdések.</h2>
        </div>
        <FaqList items={FAQ} />
      </section>
      <TrailBall selector=".ps h1, .ps h2" fromMotion={false} color="lime" />
      <JsonLd data={graph(ORGANIZATION, faqPage(FAQ))} />
    </div>
    </>
  );
}
