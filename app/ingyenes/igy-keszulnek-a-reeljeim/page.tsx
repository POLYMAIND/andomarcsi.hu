import type { Metadata } from 'next';
import Link from 'next/link';
import { CopyButton } from '@/components/CopyButton';
import { HiggsfieldLink } from '@/components/HiggsfieldLink';
import { LeadMagnetForm } from '@/components/LeadMagnetForm';
import { SiteNav } from '@/components/SiteNav';
import { HIGGSFIELD_AFFILIATE_URL, REEL_GUIDE_PATH } from '@/lib/affiliate';

export const metadata: Metadata = {
  title: 'Így készülnek a Reeljeim – ingyenes PDF',
  description: 'Forgatás nélküli, animált Reel hat lépésben: a design systemem, a promptjaim, a valódi kreditszámok és az eszközök, amikkel dolgozom. Ingyenes, 5 oldalas PDF.',
  alternates: { canonical: REEL_GUIDE_PATH },
  ...(HIGGSFIELD_AFFILIATE_URL ? {} : { robots: { index: false } }),
};

const IMG = '/segedlet/igy-keszulnek-a-reeljeim';
const grid = (min: number, gap = 16) => ({ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))`, gap }) as React.CSSProperties;
const gap = (g: string) => ({ '--gap': g }) as React.CSSProperties;

const PROMPT = `Locked static camera, single continuous shot. A black-and-white photo cut-out goat wearing sunglasses stands upright inside an orange inflatable swim ring. The goat dances with cool attitude: it bobs its head to a beat, sways its hips left and right so the swim ring swings, ears flick, and it chews. Lively, clear, funny movement the entire time. Feet stay in the same place, the whole body stays inside the frame. The goat stays black-and-white, only the ring is orange. The background is a perfectly flat, uniform, solid chroma green screen for the whole shot: no shadows, no floor, no gradient, no text.`;

const steps = [
  ['Design system', 'A színeid, a betűid és pár szabály egy lapon. Ezt kapja meg a Claude minden videó előtt, ettől ismernek rád.'],
  ['Szöveg', 'Nyolc rövid mondat, mindegyik egy jelenet. Ebből derül ki, hány kép és klip kell.'],
  ['Figura', 'Jelenetenként egy állat, fekete-fehérben, egyetlen narancs tárggyal. Ettől néz ki úgy, mintha összetartoznának.'],
  ['Mozgás', 'A képet a Higgsfielden a Seedance mozgatja meg, zöld háttér előtt. Egy klip 5–7 másodperc.'],
  ['Hang', 'A narráció a saját hangom klónja, ElevenLabsszel. Neked elég a telefonod hangrögzítője.'],
  ['Összerakás', 'Nálam a Claude írja a kódot, ami kivágja a zöldet, és szóra időzíti a feliratot. Vágóprogramban is megy.'],
];

const palette = [['Sötét', '#141216', 'háttér, szöveg'], ['Papír', '#F4F2EE', 'világos háttér'], ['Narancs', '#E47A52', 'az egyetlen kiemelés']];

const numbers = [['45 mp', 'a kész Reel'], ['8', 'mozgó klip'], ['207', 'kredit a nyolc klipre'], ['0', 'forgatási nap']];

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'clamp(24px, 4vw, 56px)' } as React.CSSProperties;
const main = { flex: '1 1 460px', minWidth: 'min(100%, 260px)' } as React.CSSProperties;

function Animal({ name, alt, w, h, max }: { name: string; alt: string; w: number; h: number; max: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`${IMG}/${name}.webp`} alt={alt} width={w} height={h} loading="lazy"
      style={{ flex: '0 1 auto', width: `min(70%, ${max}px)`, height: 'auto', margin: '0 auto', display: 'block' }} />
  );
}

export default function ReelGuideLanding() {
  return (
    <div className="page">
      <SiteNav />

      <section className="card" style={{ ...grid(360), gap: 'clamp(24px,4vw,56px)', alignItems: 'center' }}>
        <div className="stack" style={gap('22px')}>
          <div className="eyebrow">Ingyenes anyag · Reels</div>
          <h1 className="h1">Így készülnek a Reeljeim.</h1>
          <p className="lead">
            Ezt a kecskét senki nem vette fel. Egy képből lett, a Higgsfielden mozdult meg, és én beszélek alatta. Leírtam, hogyan csinálom,
            a promptokkal és a költséggel együtt.
          </p>
          <HiggsfieldLink>Kipróbálom a Higgsfieldet</HiggsfieldLink>
          <a href="#kerem" style={{ textDecoration: 'underline', textUnderlineOffset: 4, fontWeight: 600 }}>Előbb a PDF-et kérem, ingyen van</a>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <video src={`${IMG}/video-v2.mp4`} poster={`${IMG}/video-borito.jpg`} controls playsInline preload="none" width={720} height={1280}
            style={{ width: 'min(100%, 340px)', height: 'auto', borderRadius: 24, background: 'var(--ink)' }} />
        </div>
      </section>

      <section className="card stack" style={gap('28px')}>
        <h2 className="h2">Képből klip, klipből jelenet.</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 'clamp(8px, 2vw, 20px)' }}>
          {/* eslint-disable @next/next/no-img-element */}
          <figure style={{ margin: 0 }}>
            <img src={`${IMG}/figura.jpg`} alt="Fekete-fehér kecske napszemüvegben, narancs úszógumival" width={600} height={800} style={{ width: '100%', height: 'auto', borderRadius: 16, border: '1px solid var(--line)', display: 'block' }} />
            <figcaption className="muted" style={{ marginTop: 10, fontSize: 15 }}>A kép</figcaption>
          </figure>
          <figure style={{ margin: 0 }}>
            <video src={`${IMG}/klip.mp4`} poster={`${IMG}/klip.jpg`} muted loop playsInline controls preload="none" width={480} height={640} aria-label="A kecske táncol zöld háttér előtt" style={{ width: '100%', height: 'auto', borderRadius: 16, display: 'block' }} />
            <figcaption className="muted" style={{ marginTop: 10, fontSize: 15 }}>A Seedance-klip</figcaption>
          </figure>
          <figure style={{ margin: 0 }}>
            <img src={`${IMG}/borito.jpg`} alt="A kecske a kész Reelben, 2027-es felirattal" width={720} height={1280} style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', objectPosition: '50% 30%', height: 'auto', borderRadius: 16, display: 'block' }} />
            <figcaption className="muted" style={{ marginTop: 10, fontSize: 15 }}>A kész jelenet</figcaption>
          </figure>
        </div>
        <div style={row}>
        <ol style={{ ...main, listStyle: 'none', margin: 0, padding: 0 }}>
          {steps.map(([t, d], i) => (
            <li key={t} style={{ display: 'grid', gridTemplateColumns: '32px minmax(0, 1fr)', gap: 12, padding: '16px 0', borderTop: '1px solid var(--line)' }}>
              <span className="mono" style={{ color: 'var(--purple)', paddingTop: 2 }}>{i + 1}</span>
              <span style={{ lineHeight: 1.55, maxWidth: 680 }}><b style={{ fontFamily: 'var(--display)', fontSize: 19, display: 'block' }}>{t}</b>{d}</span>
            </li>
          ))}
        </ol>
        <Animal name="hod" alt="Fekete-fehér hód narancs sisakban, tervrajzzal" w={562} h={760} max={290} />
        </div>
      </section>

      <section className="card stack" style={gap('24px')}>
        <h2 className="h2">A design systemem, amiből a Claude dolgozik.</h2>
        <div style={grid(200)}>
          {palette.map(([name, hex, use]) => (
            <div key={hex}>
              <div style={{ height: 96, borderRadius: 16, background: hex, border: '1px solid var(--line)' }} />
              <div style={{ marginTop: 10, lineHeight: 1.5 }}><b>{name}</b> <span className="mono">{hex}</span><br /><span className="muted">{use}</span></div>
            </div>
          ))}
        </div>
        <p className="lead" style={{ maxWidth: 760 }}>
          A címek Poppinsszal mennek, a megjegyzések Mansalvával. A figura fekete-fehér, és egyetlen narancs tárgy van nála.
          Ennyi elég, hogy a nyolc jelenet egy sorozatnak látsszon.
        </p>
        <p style={{ margin: 0 }}>
          Még nincs sajátod? <Link href="/kurzusok/ingyenes-design-system-sablon" style={{ textDecoration: 'underline', textUnderlineOffset: 4, fontWeight: 600 }}>Töltsd ki az ingyenes design system sablonomat</Link>.
        </p>
      </section>

      <section className="card stack" style={gap('18px')}>
        <div style={row}>
          <div className="stack" style={{ ...main, ...gap('18px') }}>
            <h2 className="h2">Ezzel a prompttal táncol a kecske.</h2>
            <p className="lead">Cseréld ki benne az állatot, a tárgyat és a mozdulatot. Az utolsó mondatot hagyd benne, attól lesz könnyen kivágható.</p>
          </div>
          <Animal name="polip" alt="Fekete-fehér polip narancs telefonkagylóval" w={700} h={579} max={300} />
        </div>
        <figure className="guide-prompt" style={{ margin: 0 }}>
          <figcaption><span className="mono">Prompt · Seedance 2.0, 5 mp, 3:4</span><CopyButton text={PROMPT} /></figcaption>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{PROMPT}</pre>
        </figure>
      </section>

      <section className="card dark stack" style={gap('28px')}>
        <h2 className="h2">Mennyibe kerül egy ilyen Reel?</h2>
        <div style={grid(150, 24)}>
          {numbers.map(([n, l]) => (
            <div key={l}>
              <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 'clamp(36px, 5vw, 56px)', letterSpacing: '-.03em', lineHeight: 1.1 }}>{n}</div>
              <div style={{ color: '#cfcad4' }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={row}>
          <div className="stack" style={{ ...main, ...gap('20px') }}>
        <p className="lead" style={{ maxWidth: 680 }}>
          A képek ezen felül vannak, darabonként 1–2 kredit, és a próbálkozás is fogyaszt. A Higgsfield Plus csomagjában havi 1200 kredit van,
          ebből nagyjából öt ilyen videó jön ki. Elsőre egy jelenetet csinálj: az 5 másodperces klip nekem 22,5 kredit volt.
        </p>
        <p style={{ margin: 0, fontSize: 14, color: '#cfcad4' }}>
          Saját fogyasztás, 2026. december 31. A csomag adatai a <a href="https://higgsfield.ai/pricing" target="_blank" rel="noopener nofollow" style={{ textDecoration: 'underline' }}>Higgsfield árlistájáról</a>, 2027. január 1-jén.
          Előfizetés előtt nézd meg a friss árat.
        </p>
          </div>
          <Animal name="horcsog" alt="Fekete-fehér hörcsög narancs nyakkendőben fut a mókuskerékben" w={647} h={760} max={320} />
        </div>
      </section>

      <section id="higgsfield" className="card stack" style={{ ...gap('20px'), scrollMarginTop: 24 }}>
        <div style={row}>
        <div className="stack" style={{ ...main, ...gap('20px') }}>
        <h2 className="h2">Mielőtt regisztrálsz</h2>
        <div className="stack" style={{ ...gap('12px'), maxWidth: 680, lineHeight: 1.6, fontSize: 17 }}>
          <p style={{ margin: 0 }}><b>Legyen kész a szöveged.</b> Aki új fiókot nyit a linkemen, annak a Higgsfield jelenleg legfeljebb 50% kedvezményt ad az első fizetésre, de csak a regisztrációtól számított három órán át. A pontos ajánlatot náluk látod.</p>
          <p style={{ margin: 0 }}><b>Böngészőben nyisd meg.</b> Ha Instagramról jöttél, előbb nyisd meg ezt az oldalt Safariban vagy Chrome-ban, és ott regisztrálj. Ha közben böngészőt váltasz, elveszhet, hogy a linkemről érkeztél.</p>
          <p style={{ margin: 0 }}><b>Nézd meg, melyik modell van a csomagban.</b> A Starterben a Seedance 2.0-nak csak a Fast és a Mini változata van. Én a teljes 2.0-t használom, az a Plusban van benne.</p>
        </div>
        <HiggsfieldLink>Megnyitom a Higgsfieldet</HiggsfieldLink>
        </div>
        <Animal name="pingvin" alt="Fekete-fehér pingvin búvárszemüvegben, naptárral a kezében" w={440} h={760} max={290} />
        </div>
      </section>

      <section id="kerem" className="card amber stack" style={{ ...gap('18px'), scrollMarginTop: 24 }}>
        <div style={row}>
        <div className="stack" style={{ ...main, ...gap('18px') }}>
        <h2 className="h2">Kéred a teljes leírást?</h2>
        <p className="lead" style={{ color: 'var(--ink)' }}>Öt oldal PDF: a hat lépés, a design systemem, a kép- és a mozgásprompt, a költség, a Higgsfield bekötése a Claude-ba, és amire figyelj, hogy ne menjen kárba a kredited. Előfizetés nélkül is a tiéd.</p>
        <div style={{ width: '100%', maxWidth: 560, background: '#fff', borderRadius: 24, padding: 20 }}>
          <LeadMagnetForm magnet="igy-keszulnek-a-reeljeim" button="Kérem" />
        </div>
        </div>
        <Animal name="kecske2" alt="Fekete-fehér kecske kalapban, bőrönddel" w={412} h={760} max={270} />
        </div>
      </section>

      <p className="muted" style={{ margin: 0, padding: '0 8px' }}>
        A Claude-os részt is megtanulnád? <Link href="/polysuli" style={{ textDecoration: 'underline' }}>PolySuli</Link>. Csapattal jönnél? <Link href="/vallalati-oktatas" style={{ textDecoration: 'underline' }}>Vállalati oktatás</Link>.
      </p>
    </div>
  );
}
