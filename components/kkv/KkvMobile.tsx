import Link from 'next/link';

// Mobil (és csökkentett mozgású) főoldal: appszerű, hüvelykujjal kezelhető.
// Ugyanaz a történet, mint az asztali motionben, egymás alá rendezve.
const TASKS = [
  ['AJÁNLAT', 'Árajánlat új ügyfélnek'],
  ['E-MAIL', 'Válasz egy reklamációra'],
  ['RIPORT', 'Heti értékesítési riport'],
  ['JEGYZET', 'Meeting-összefoglaló'],
  ['PÁLYÁZAT', 'Pályázati szöveg, 2. kör'],
  ['LINKEDIN', 'Céges poszt a hírről'],
];

export function KkvMobile() {
  return (
    <div className="kkvm">
      <header className="kkvm-top">
        <Link href="/" className="kkvm-logo">
          andormarcsi<span>.</span>
        </Link>
        <Link href="/belepes" className="kkvm-btn ghost sm">
          Belépés
        </Link>
      </header>

      {/* 01 · nyitókép */}
      <section className="kkvm-sec kkvm-hero">
        <p className="kkvm-eyebrow">CLAUDE KKV-KNAK · ANDOR MARCSI</p>
        <h1 className="kkvm-h1">
          Kevesebb rutinmunka, <span className="kkvm-accent">több ügyfél.</span>
        </h1>
        <div className="kkvm-head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marcsi-fej.webp" alt="Andor Marcsi" width={260} height={409} />
          <span className="kkvm-ball" aria-hidden="true" />
        </div>
        <p className="kkvm-mono">&gt; IDŐT SPÓROLÓ RUTINOK BETÖLTÉSE<span className="kkvm-caret" aria-hidden="true" /></p>
        <div className="kkvm-ctas">
          <Link href="/elofizetes" className="kkvm-btn primary">Csatlakozom – 14 990 Ft/hó</Link>
          <Link href="/kurzusok" className="kkvm-btn ghost">Mit kapok?</Link>
        </div>
      </section>

      {/* 02 · kód nélkül */}
      <section className="kkvm-sec kkvm-coral">
        <p className="kkvm-eyebrow ink">AMIHEZ NEM KELL PROGRAMOZÓ</p>
        <h2 className="kkvm-mega">
          Kód
          <br />
          nélkül<span className="kkvm-dot" aria-hidden="true" />
        </h2>
        <p className="kkvm-p ink">Nem kell programozónak lenned. Ha tudsz e-mailt írni, Claude-dal is tudsz dolgozni – megmutatom, hogyan.</p>
      </section>

      {/* 03 · a fordulat */}
      <section className="kkvm-sec">
        <p className="kkvm-eyebrow">A FORDULAT</p>
        <h2 className="kkvm-h2">
          Kézzel, órákig. <span className="kkvm-accent">Vagy gyorsabban, előrébb.</span>
        </h2>
        <div className="kkvm-ba">
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/marcsi-fej.webp" alt="" className="bw" />
            <figcaption>ELŐTTE · KÉZZEL</figcaption>
          </figure>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/marcsi-fej.webp" alt="" />
            <figcaption className="on">UTÁNA · ELŐRÉBB</figcaption>
          </figure>
        </div>
        <p className="kkvm-p">Amíg a konkurencia még gépel, te már a következő ügyfélnél tartasz.</p>
      </section>

      {/* 04 · rendrakás */}
      <section className="kkvm-sec">
        <p className="kkvm-eyebrow">AMIT MEGTANULSZ</p>
        <h2 className="kkvm-h2">
          A káoszból <span className="kkvm-accent">rend.</span>
        </h2>
        <div className="kkvm-tasks">
          {TASKS.map(([k, t]) => (
            <div key={k} className="kkvm-task kkvm-rv">
              <span className="k">{k}</span>
              <span className="t">{t}</span>
              <span className="done">
                <i aria-hidden="true" />
                KÉSZ
              </span>
            </div>
          ))}
        </div>
        <p className="kkvm-p">Ugyanaz a munka. Csak már nem te gépeled végig.</p>
      </section>

      {/* 05 · a gyakorlat */}
      <section className="kkvm-sec">
        <p className="kkvm-eyebrow">ÍGY NÉZ KI A GYAKORLATBAN</p>
        <h2 className="kkvm-h2">
          Egy kérés. <span className="kkvm-accent">Kész ajánlat.</span>
        </h2>
        <div className="kkvm-chat">
          <div className="kkvm-chat-top">
            <i aria-hidden="true" />
            <b>Claude</b>
            <span>ÚJ BESZÉLGETÉS</span>
          </div>
          <p className="me">Írj árajánlatot egy új ügyfélnek: 3 napos irodafestés, anyaggal együtt. Barátságos, de határozott hangnemben.</p>
          <p className="ai kkvm-rv">
            Kedves [Ügyfél]! Köszönöm a megkeresést. Az irodafestést 3 munkanap alatt vállalom, az anyagköltséggel együtt [ÖSSZEG] Ft + áfa áron. Az ajánlat 30 napig érvényes – ha megfelel, akár jövő héten kezdhetünk.
          </p>
        </div>
        <p className="kkvm-p">Nem kell parancsokat tanulnod. Magyarul leírod, mit szeretnél, Claude megírja az első változatot – te csak átnézed és elküldöd.</p>
      </section>

      {/* 06 · ki tanít */}
      <section className="kkvm-sec kkvm-cream">
        <p className="kkvm-eyebrow ink">KI TANÍT?</p>
        <h2 className="kkvm-h2 ink">
          Nem elméletet tanítok. <span className="kkvm-accent-d">Működő folyamatot.</span>
        </h2>
        <p className="kkvm-p ink">
          Marketinges háttérrel, a legfrissebb tudással, valós céges környezetben tesztelve. Amit az ügyfeleimnél beállítok és bevált, azt tanítom meg neked – lépésről lépésre.
        </p>
      </section>

      {/* 07 · kezdjük */}
      <section className="kkvm-sec kkvm-end" id="tagsag">
        <p className="kkvm-eyebrow">KÉSZEN ÁLLSZ?</p>
        <h2 className="kkvm-mega light">
          Kezdjük<span className="kkvm-dot coral" aria-hidden="true" />
        </h2>
        <p className="kkvm-lead">Legyél a csapat tagja.</p>
        <ul className="kkvm-list">
          <li>77 lecke, hetente 2 új</li>
          <li>Letölthető skillek és útmutatók</li>
          <li>AI-segéd, ha elakadsz</li>
        </ul>
        <div className="kkvm-ctas">
          <Link href="/elofizetes" className="kkvm-btn primary">Csatlakozom – 14 990 Ft/hó</Link>
          <Link href="/kurzusok" className="kkvm-btn ghost">Mit kapok?</Link>
        </div>
      </section>

      {/* alsó fülsáv – appszerű navigáció */}
      <nav className="kkvm-tabs" aria-label="Fő navigáció">
        <Link href="/" aria-current="page">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /></svg>
          Főoldal
        </Link>
        <Link href="/kurzusok">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM10 9l5 3-5 3z" /></svg>
          Tudástár
        </Link>
        <Link href="/polysuli">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" /></svg>
          PolySuli
        </Link>
        <Link href="/dashboard">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1.5-4 5-6 8-6s6.5 2 8 6" /></svg>
          Fiókom
        </Link>
      </nav>
    </div>
  );
}
