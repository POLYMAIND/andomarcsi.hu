import type { Metadata } from 'next';
import { Fill, LegalPage } from '@/components/Legal';
import { COMPANY, PROCESSORS } from '@/lib/company';

export const metadata: Metadata = { title: 'Adatkezelési tájékoztató', alternates: { canonical: '/adatvedelem' } };

const ACTIVITIES = [
  {
    name: 'Felhasználói fiók és belépés',
    data: 'e-mail cím, név (ha megadod), belépések időpontja',
    purpose: 'a fiók létrehozása (belépés nélküli vásárlásnál a fizetés után, a fizetéskor megadott e-mail címmel), belépő link küldése, a megvásárolt anyagok elérése',
    basis: 'szerződés teljesítése (GDPR 6. cikk (1) b))',
    retention: 'a fiók törléséig; törlést bármikor kérhetsz',
  },
  {
    name: 'Vásárlás, előfizetés és számlázás',
    data: 'név, e-mail, számlázási cím (cégnél cégnév, adószám), a vásárolt termék vagy előfizetés, összeg, időpont, az előfizetés állapota; a kártyaadatokat csak a Stripe kezeli',
    purpose: 'a vásárlás és a havi előfizetés teljesítése, a havidíj terhelése, számla kiállítása (Billingo), könyvelés',
    basis: 'szerződés teljesítése és jogi kötelezettség (GDPR 6. cikk (1) b) és c)); a számviteli bizonylatokat a számviteli törvény (2000. évi C. tv. 169. §) alapján 8 évig meg kell őrizni',
    retention: '8 év (számviteli bizonylatok)',
  },
  {
    name: 'Mentorprogram – jelentkezés és vásárlás',
    data: 'név, e-mail, telefonszám (ha megadod), a választott témakör(ök), a vállalkozásod és a célod leírása, a fizetés ténye',
    purpose: 'a jelentkezés elbírálása, kapcsolatfelvétel, a konzultációk időpontjának egyeztetése és megtartása; a jelentkezést ügyfélkezelő rendszerünkben (PolyOS) is rögzítjük',
    basis: 'szerződés megkötését megelőző lépések és a szerződés teljesítése (GDPR 6. cikk (1) b))',
    retention: 'ha nem jön létre szerződés, a jelentkezéstől számított 1 évig; szerződés esetén az elévülési időig (5 év), a számla 8 évig',
  },
  {
    name: 'Vállalati oktatás – jelentkezés',
    data: 'a kapcsolattartó neve, e-mail címe, a cég neve, a csapat mérete, a választott program, az üzenet',
    purpose: 'a jelentkezés feldolgozása, kapcsolatfelvétel, a képzés egyeztetése és megtartása; a jelentkezést ügyfélkezelő rendszerünkben (PolyOS) is rögzítjük',
    basis: 'a cég (szerződő fél) részéről szerződés előkészítése és teljesítése, a kapcsolattartó adatainál jogos érdek (GDPR 6. cikk (1) b) és f))',
    retention: 'ha nem jön létre szerződés, a jelentkezéstől számított 1 évig; szerződés esetén az elévülési időig (5 év), a számla 8 évig',
  },
  {
    name: 'Zárt közösség (tagoknak)',
    data: 'megjelenített név, profilkép és rövid bemutatkozás (ha megadod), bejegyzések, hozzászólások, feltöltött képek és videók, reakciók; értesítési beállítások',
    purpose: 'a közösségi felület működtetése, a tagok közti beszélgetés, értesítő e-mailek az új bejegyzésekről és válaszokról',
    basis: 'szerződés teljesítése (GDPR 6. cikk (1) b)); a közösség moderálásánál jogos érdek (f))',
    retention: 'amíg a tartalmat nem törlöd, illetve a fiók törléséig; a közzétett tartalmat a közösség többi tagja látja',
  },
  {
    name: 'Tanulási haladás',
    data: 'elvégzett leckék, beiratkozott kurzusok',
    purpose: 'a haladásod megjelenítése a „Saját tanulás” oldalon',
    basis: 'szerződés teljesítése (GDPR 6. cikk (1) b))',
    retention: 'a fiók törléséig',
  },
  {
    name: '„Értesítést kérek” feliratkozás',
    data: 'e-mail cím, név (ha megadod), a kurzus, a hozzájárulás időpontja',
    purpose: 'értesítés a kurzus indulásáról és kapcsolódó ajánlatokról; az adatokat ügyfélkezelő rendszerünkben (PolyOS) is tároljuk',
    basis: 'hozzájárulás (GDPR 6. cikk (1) a)), amely bármikor visszavonható',
    retention: 'a hozzájárulás visszavonásáig (leiratkozásig)',
  },
  {
    name: 'Ingyenes anyagok és ingyenes kurzusok igénylése',
    data: 'e-mail cím, név (ha megadod), a letöltött anyag, a hozzájárulás időpontja, kértél-e hírlevelet is',
    purpose: 'a letöltési link átadása, az anyaghoz kapcsolódó tippek és ajánlatok küldése; az adatokat ügyfélkezelő rendszerünkben (PolyOS) is tároljuk',
    basis: 'hozzájárulás (GDPR 6. cikk (1) a)), amely bármikor visszavonható',
    retention: 'a hozzájárulás visszavonásáig (leiratkozásig)',
  },
  {
    name: 'Látogatottsági statisztika (Google Analytics)',
    data: 'álnevesített használati adatok: megnézett oldalak, eszköz és böngésző típusa, hozzávetőleges hely (ország/város), forrás (honnan érkeztél)',
    purpose: 'az oldal és a kurzusok fejlesztése – látni, mi hasznos és mi nem',
    basis: 'hozzájárulás (GDPR 6. cikk (1) a)), amely a „Sütibeállítások” linken bármikor visszavonható',
    retention: 'a Google Analytics adatmegőrzési beállítása szerint (legfeljebb 14 hónap)',
  },
  {
    name: 'Hirdetésmérés (Meta pixel)',
    data: 'álnevesített használati adatok: megnézett oldalak, a vásárlás megkezdése és befejezése (összeg, kurzus), böngésző- és eszközazonosítók; a Meta (Facebook, Instagram) ezeket a fiókoddal összekapcsolhatja',
    purpose: 'a Facebook- és Instagram-hirdetéseink eredményének mérése, és hogy a hirdetéseket azoknak mutassuk, akiket érdekelhetnek (újracélzás is)',
    basis: 'hozzájárulás (GDPR 6. cikk (1) a)), amely a „Sütibeállítások” linken bármikor visszavonható; a Metával közös adatkezelők vagyunk a gyűjtés és továbbítás tekintetében',
    retention: 'a Meta adatmegőrzési szabályai szerint (a _fbp süti legfeljebb 90 nap)',
  },
  {
    name: 'Hírlevél',
    data: 'e-mail cím, a hozzájárulás időpontja',
    purpose: 'havi hírlevél, hasznos tippek és ajánlatok küldése; az adatokat ügyfélkezelő rendszerünkben (PolyOS) is tároljuk',
    basis: 'hozzájárulás (GDPR 6. cikk (1) a)), amely bármikor visszavonható',
    retention: 'a hozzájárulás visszavonásáig (leiratkozásig)',
  },
  {
    name: 'AI segítő (csevegő)',
    data: 'a csevegőbe írt kérdések és a megnyitott kurzus/lecke címe; a felhasználó azonosítója a napi keret számolásához',
    purpose: 'válasz a tanulással kapcsolatos kérdésekre',
    basis: 'szerződés teljesítése (GDPR 6. cikk (1) b))',
    retention: 'a beszélgetések szövegét mi nem tároljuk; a napi kérdésszámot napi bontásban tároljuk. Az Anthropic a saját feltételei szerint, korlátozott ideig kezelheti a kéréseket.',
  },
  {
    name: 'Kapcsolatfelvétel e-mailben',
    data: 'név, e-mail cím, az üzenet tartalma',
    purpose: 'kérdések, panaszok megválaszolása',
    basis: 'jogos érdek / panasz esetén jogi kötelezettség (GDPR 6. cikk (1) f) és c))',
    retention: 'az ügy lezárásától számított 5 évig (panasz esetén a fogyasztóvédelmi törvény szerint)',
  },
  {
    name: 'Szervernaplók',
    data: 'IP-cím, böngésző adatai, a kérés időpontja és útvonala',
    purpose: 'a Weboldal biztonságos működése, hibakeresés, visszaélések megelőzése',
    basis: 'jogos érdek (GDPR 6. cikk (1) f))',
    retention: 'a tárhelyszolgáltató beállításai szerint, jellemzően néhány nap–néhány hét',
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage eyebrow="Jogi információk" title="Adatkezelési tájékoztató">
      <p>
        Ez a tájékoztató leírja, hogyan kezeljük a személyes adataidat a {COMPANY.brand} használata során, az Európai Unió általános adatvédelmi
        rendelete (GDPR, 2016/679/EU) és az információs önrendelkezési jogról szóló 2011. évi CXII. törvény (Infotv.) alapján.
      </p>

      <h2>1. Az adatkezelő</h2>
      <p>
        <Fill v={COMPANY.name} /> · Székhely: <Fill v={COMPANY.seat} /> · Nyilvántartási szám: <Fill v={COMPANY.registryNo} /> · Adószám:{' '}
        <Fill v={COMPANY.taxNumber} /> · E-mail:{' '}
        <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> · Telefon: <Fill v={COMPANY.phone} />
      </p>

      <h2>2. Milyen adatokat, miért és meddig kezelünk?</h2>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Adatkezelés</th><th>Kezelt adatok</th><th>Cél</th><th>Jogalap</th><th>Időtartam</th></tr></thead>
          <tbody>
            {ACTIVITIES.map((a) => (
              <tr key={a.name}>
                <td><strong>{a.name}</strong></td>
                <td>{a.data}</td>
                <td>{a.purpose}</td>
                <td>{a.basis}</td>
                <td>{a.retention}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>3. Adatfeldolgozók, adattovábbítás</h2>
      <p>Az alábbi szolgáltatókat vesszük igénybe; ők csak a feladatukhoz szükséges adatokat kapják meg, a mi utasításaink szerint.</p>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Szolgáltató</th><th>Feladat</th><th>Adatvédelmi tájékoztató</th></tr></thead>
          <tbody>
            {PROCESSORS.map((p) => (
              <tr key={p.name}>
                <td><strong>{p.name}</strong>{p.transfer && <><br /><span className="muted" style={{ fontSize: 12 }}>EU-n kívüli (USA) adattovábbítás is lehetséges</span></>}</td>
                <td>{p.role}</td>
                <td><a href={p.site} target="_blank" rel="noreferrer">megnyitás ↗</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        A hírlevél- és „Értesítést kérek” feliratkozók, az ingyenes kurzusok és anyagok igénylői, valamint a mentorprogramra és a vállalati oktatásra
        jelentkezők nevét, e-mail címét és a jelentkezés adatait ügyfélkezelő rendszerünkben, a <strong>PolyOS</strong>-ben is kezeljük; a hírleveleket és a
        kurzusindulásról szóló értesítéseket is innen küldjük. A PolyOS-t a <strong>Polymaind Kft.</strong> üzemelteti, akit adatfeldolgozóként, adatfeldolgozói szerződés alapján veszünk igénybe: az adatokat kizárólag a mi utasításunk szerint, a
        fenti célokra kezeli, és nem használja fel saját céljaira.
      </p>
      <p>
        Az EU-n kívüli (USA) adattovábbítás az Európai Bizottság megfelelőségi határozata (EU–USA adatvédelmi keretrendszer) vagy általános szerződési
        feltételek (SCC) alapján történik. Adatot harmadik félnek nem adunk el, és csak jogszabályi kötelezettség esetén adunk át hatóságnak.
      </p>

      <h2 id="sutik">4. Sütik (cookie-k)</h2>
      <p>
        A Weboldal a működéshez <strong>feltétlenül szükséges sütiket</strong> használja – ezekhez nem kell hozzájárulás. Statisztikai és hirdetési sütit
        (Google Analytics, Meta pixel) <strong>csak a hozzájárulásoddal</strong> használunk: az első látogatáskor megjelenő sávon dönthetsz, és a döntésedet
        bármikor megváltoztathatod a lábléc „Sütibeállítások” linkjén.
      </p>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Süti</th><th>Cél</th><th>Időtartam</th></tr></thead>
          <tbody>
            <tr><td><code>sb-…-auth-token</code></td><td>Bejelentkezés megőrzése (Supabase)</td><td>a kijelentkezésig, legfeljebb néhány hét</td></tr>
            <tr><td><code>cookie-consent</code> (helyi tárhely)</td><td>A sütikkel kapcsolatos döntésed megjegyzése</td><td>amíg nem törlöd</td></tr>
            <tr><td><code>_ga</code>, <code>_ga_…</code></td><td>Látogatottsági statisztika (Google Analytics) – <strong>csak hozzájárulással</strong>; a Google Analytics 4 nem tárolja az IP-címet</td><td>legfeljebb 2 év</td></tr>
            <tr><td><code>_fbp</code>, <code>_fbc</code></td><td>Hirdetésmérés és újracélzás (Meta pixel) – <strong>csak hozzájárulással</strong></td><td>legfeljebb 90 nap</td></tr>
            <tr><td><code>__stripe_mid</code>, <code>__stripe_sid</code></td><td>Biztonságos fizetés, csalásmegelőzés – csak a Stripe fizetési oldalán</td><td>a Stripe szabályai szerint</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        A videókat a YouTube „fokozott adatvédelmi módjában” (youtube-nocookie.com) ágyazzuk be: a YouTube csak a videó elindításakor tárolhat adatot a
        böngésződben, a saját adatkezelési szabályai szerint.
      </p>

      <h2>5. A jogaid</h2>
      <ul>
        <li><strong>Hozzáférés:</strong> tájékoztatást kérhetsz arról, milyen adataidat kezeljük.</li>
        <li><strong>Helyesbítés:</strong> kérheted a pontatlan adatok javítását.</li>
        <li><strong>Törlés:</strong> kérheted az adataid törlését (kivéve, amit jogszabály alapján meg kell őriznünk, pl. számlák).</li>
        <li><strong>Korlátozás és tiltakozás:</strong> kérheted az adatkezelés korlátozását, illetve tiltakozhatsz a jogos érdeken alapuló adatkezelés ellen.</li>
        <li><strong>Adathordozhatóság:</strong> kérheted, hogy az általad megadott adatokat géppel olvasható formában kiadjuk.</li>
        <li><strong>Automatizált döntéshozatal:</strong> rólad automatizált döntést (profilalkotást is beleértve), amely joghatással járna, nem hozunk.</li>
        <li><strong>Hozzájárulás visszavonása:</strong> a feliratkozásodat bármikor visszavonhatod (pl. a levelekben lévő leiratkozó linkkel vagy e-mailben); ez nem érinti a korábbi adatkezelés jogszerűségét.</li>
      </ul>
      <p>
        Kérésedet a <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> címre küldheted; legkésőbb 1 hónapon belül válaszolunk.
      </p>

      <h2>6. Jogorvoslat</h2>
      <p>
        Ha úgy érzed, hogy az adataid kezelése nem jogszerű, panaszt tehetsz a Nemzeti Adatvédelmi és Információszabadság Hatóságnál (NAIH, 1055
        Budapest, Falk Miksa utca 9–11., <a href="https://naih.hu" target="_blank" rel="noreferrer">naih.hu</a>, ugyfelszolgalat@naih.hu), vagy bírósághoz
        fordulhatsz. Kérjük, előbb keress minket, hátha gyorsabban rendezni tudjuk.
      </p>

      <h2>7. Kiskorúak</h2>
      <p>
        A szolgáltatásokat 16 éven felülieknek szánjuk. 16 év alatti személy adatait tudatosan nem kezeljük; ha tudomásunkra jut, hogy ilyen adat
        került hozzánk, töröljük.
      </p>

      <h2>8. Adatbiztonság, adatvédelmi incidens</h2>
      <p>
        Az adatokat titkosított kapcsolaton (HTTPS) keresztül továbbítjuk, a hozzáférést jogosultságokhoz kötjük, jelszót nem tárolunk (belépés e-mailes
        linkkel), a bankkártyaadatok pedig hozzánk nem kerülnek. Adatvédelmi incidens esetén azt nyilvántartjuk, 72 órán belül bejelentjük a NAIH-nak,
        és ha az incidens valószínűleg magas kockázattal jár rád nézve, téged is haladéktalanul tájékoztatunk.
      </p>

      <h2>9. A tájékoztató módosítása</h2>
      <p>
        A tájékoztatót a szolgáltatások vagy a jogszabályok változásakor frissítjük; a hatályos változat mindig ezen az oldalon olvasható, az oldal tetején
        feltüntetett hatálybalépési dátummal.
      </p>
    </LegalPage>
  );
}
