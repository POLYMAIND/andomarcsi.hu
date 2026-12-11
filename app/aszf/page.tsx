import type { Metadata } from 'next';
import Link from 'next/link';
import { Fill, LegalPage } from '@/components/Legal';
import { COMPANY } from '@/lib/company';
import { ACADEMY_PRICES } from '@/lib/polyakademia';
import { SUBSCRIPTION } from '@/lib/config';
import { formatHuf } from '@/lib/format';

export const metadata: Metadata = { title: 'Általános Szerződési Feltételek', alternates: { canonical: '/aszf' } };

export default function TermsPage() {
  return (
    <LegalPage eyebrow="Jogi információk" title="Általános Szerződési Feltételek (ÁSZF)">
      <h2>1. A Szolgáltató</h2>
      <p>
        Név: <Fill v={COMPANY.name} /> · Székhely: <Fill v={COMPANY.seat} /> · Nyilvántartási szám: <Fill v={COMPANY.registry} /> · Adószám:{' '}
        <Fill v={COMPANY.taxNumber} /> (alanyi adómentes – AAM) · E-mail: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> · Telefon:{' '}
        <Fill v={COMPANY.phone} />
      </p>
      <p>
        A jelen ÁSZF a {COMPANY.brand} weboldalon (a továbbiakban: Weboldal) elérhető szolgáltatások igénybevételének feltételeit tartalmazza a Szolgáltató és
        a szolgáltatást igénybe vevő személy vagy szervezet (a továbbiakban: Felhasználó) között. A szerződés nyelve magyar, a szerződés elektronikus úton jön
        létre, nem minősül írásba foglalt szerződésnek, és azt a Szolgáltató nem iktatja. A Weboldal szolgáltatásait 16. életévüket betöltött személyek vehetik
        igénybe. <strong>Fogyasztó</strong> az a természetes személy, aki szakmája, önálló foglalkozása vagy üzleti tevékenysége körén kívül jár el; a
        fogyasztókat megillető jogok (pl. elállási jog) csak őket illetik meg.
      </p>

      <h2>2. A szolgáltatások</h2>
      <ul>
        <li><strong>Online videókurzusok és csomagok:</strong> előre felvett videóleckékből, leírásokból és kiegészítő anyagokból álló digitális tartalom, amely a Weboldalon, belépés után érhető el; csomagban több kurzus kedvezményes áron.</li>
        <li><strong>Zsebcsomagok és skill-anyagok:</strong> letölthető digitális tartalom (kész promptok, skillek, útmutatók).</li>
        <li><strong>Ingyenes tartalmak:</strong> ingyenes kurzusok, előzetes leckék és ingyenes anyagok; ez utóbbiak az e-mail-cím megadásával érhetők el.</li>
        <li><strong>„Hamarosan” kurzusok:</strong> még el nem indult kurzusok, amelyekre fizetés nélkül értesítés kérhető. Ezekre a Weboldalon nem lehet fizetni.</li>
        <li><strong>Előfizetés (tagság):</strong> havidíjas hozzáférés az előfizetésbe tartozó anyagokhoz, heti online Q&amp;A és zárt közösség (lásd 7. pont).</li>
        <li><strong>Mentorprogram:</strong> személyes, online konzultáció magánszemélyeknek és vállalkozóknak (lásd 8. pont).</li>
        <li><strong>Élő workshop:</strong> meghatározott időpontban és helyszínen, személyes részvétellel tartott alkalom (pl. Claude-kóstoló; lásd 6. pont).</li>
        <li><strong>Vállalati oktatás:</strong> céges workshop és bevezetési program cégeknek, szervezeteknek (lásd 9. pont).</li>
        <li><strong>AI segítő:</strong> a kurzusoldalakon elérhető, mesterséges intelligenciával működő tanulássegítő csevegő (lásd 12. pont).</li>
      </ul>

      <h2>3. Fiók és belépés</h2>
      <p>
        A kurzusok használatához felhasználói fiók szükséges, amely az e-mail cím megadásával, a kiküldött belépő link megnyitásával jön létre. Kurzust
        belépés nélkül is meg lehet vásárolni: ilyenkor a fiók a sikeres fizetés után, a fizetéskor megadott e-mail címre jön létre, és oda érkezik a belépő
        link. A Felhasználó felel azért, hogy a megadott e-mail cím a sajátja, és a fiókjához más ne férjen hozzá. Egy fiókot egy személy használhat; a
        belépési lehetőség továbbadása, megosztása tilos.
      </p>

      <h2>4. Árak</h2>
      <p>
        Az árak forintban értendő bruttó végösszegek. {COMPANY.vatNote} Az aktuális árakat az adott termék vagy szolgáltatás oldala tartalmazza. Időszakos
        akció esetén az akció kezdete és vége, valamint az eredeti ár is fel van tüntetve. A Szolgáltató az árak változtatásának jogát fenntartja; a változás a
        már megkötött szerződéseket nem érinti. Nyilvánvalóan hibás ár (pl. 0 Ft vagy a szokásostól jelentősen eltérő ár) esetén a Szolgáltató nem köteles a
        hibás áron teljesíteni, hanem felajánlja a helyes áron történő teljesítést, amelynek ismeretében a Felhasználó elállhat a vásárlástól.
      </p>

      <h2>5. Online vásárlás menete, a szerződés létrejötte</h2>
      <ol>
        <li>A Felhasználó kiválasztja a terméket vagy szolgáltatást, és a „Megveszem” (előfizetésnél „Csatlakozom”) gombra kattint. Előfizetéshez belépés szükséges.</li>
        <li>A megrendelés elküldése előtt elfogadja a jelen ÁSZF-et és megismeri az <Link href="/adatvedelem">Adatkezelési tájékoztatót</Link>; digitális tartalomnál, illetve szolgáltatásnál megteszi a 6. pont szerinti nyilatkozatot.</li>
        <li>A fizetés a Stripe biztonságos fizetési oldalán, bankkártyával történik. A kártyaadatokat a Szolgáltató nem látja és nem tárolja.</li>
        <li>A szerződés a sikeres fizetéssel jön létre. A Szolgáltató a vásárlást e-mailben visszaigazolja, és az elektronikus számlát e-mailben megküldi.</li>
        <li>Az adatbeviteli hibák a fizetés véglegesítése előtt bármikor javíthatók (visszalépés az előző oldalra, a fizetési oldal bezárása).</li>
      </ol>

      <h2>6. Teljesítés és elállási jog</h2>
      <p>
        <strong>Digitális tartalom (kurzus, csomag, zsebcsomag):</strong> a megvásárolt tartalom a sikeres fizetés után azonnal elérhető a Felhasználó
        fiókjában („Saját tanulás”), letölthető csomagnál a termék oldalán. A hozzáférés határozatlan időre szól, a Weboldal működéséig; a Szolgáltató a
        tartalmat frissítheti, javíthatja. A fogyasztót főszabály szerint 14 napos elállási jog illeti meg. A nem tárgyi adathordozón nyújtott digitális
        tartalomra vonatkozó szerződésnél azonban a 45/2014. (II. 26.) Korm. rendelet 29. § (1) bekezdés m) pontja alapján a fogyasztó nem gyakorolhatja az
        elállási jogát, ha a teljesítés a kifejezett, előzetes beleegyezésével kezdődött meg, és egyidejűleg tudomásul vette, hogy ezzel elveszíti az elállási
        jogát. Ezt a nyilatkozatot a vásárlás előtt jelölőnégyzettel teszi meg, és a Szolgáltató a visszaigazolásban megerősíti.
      </p>
      <p>
        <strong>Szolgáltatás (mentorprogram, fogyasztóként megvásárolva):</strong> a fogyasztó a szerződés megkötésétől számított 14 napon belül indoklás nélkül
        elállhat. Ha a fogyasztó kifejezetten kérte, hogy a szolgáltatás nyújtása az elállási határidő lejárta előtt megkezdődjön, és a vásárláskor ezt
        jelölőnégyzettel kérte, akkor elállás esetén a már teljesített szolgáltatás arányos díját meg kell fizetnie (45/2014. Korm. rendelet 25. §), a
        szolgáltatás teljes teljesítése után pedig az elállási jog megszűnik (29. § (1) a) pont).
      </p>
      <p>
        <strong>Élő workshop (meghatározott időpontban és helyszínen, személyes részvétellel tartott alkalom, pl. Claude-kóstoló):</strong> a részvételi díj
        az alkalom oldalán megadott időpontra és helyszínre szóló helyet, az oktatást és az ott feltüntetett étkezést tartalmazza. A hely a díj megfizetésével
        válik véglegessé. <strong>A részvétel nem mondható le, a befizetett díjat a Szolgáltató nem téríti vissza; a hely azonban díjmentesen átruházható</strong>:
        a Felhasználó maga helyett más személyt küldhet, ha annak nevét és e-mail címét legkésőbb az alkalmat megelőző napon e-mailben megírja a{' '}
        <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> címre. Mivel a szerződés meghatározott teljesítési időpontra szól, a fogyasztót a 45/2014.
        (II. 26.) Korm. rendelet 29. § (1) bekezdés l) pontja alapján nem illeti meg a 14 napos elállási jog. Ha az alkalmat a Szolgáltató mondja le vagy
        teszi más időpontra, a Felhasználó választhat: részt vesz az új időpontban, vagy visszakapja a teljes befizetett díjat.
      </p>
      <p>
        <strong>Az elállás módja:</strong> az elállási szándékot egyértelmű nyilatkozattal (pl. e-mailben a <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>{' '}
        címre), vagy az alábbi nyilatkozat-minta felhasználásával lehet közölni. A Szolgáltató a visszatérítendő összeget az elállásról való tudomásszerzéstől
        számított 14 napon belül, az eredeti fizetési móddal fizeti vissza.
      </p>

      <h2>7. Előfizetés (tagság)</h2>
      <p>
        A tagság díja havi {formatHuf(SUBSCRIPTION.priceHuf)}, amely a fizetés napján, majd havonta automatikusan terhelődik a megadott bankkártyára. A tagság
        ideje alatt a Felhasználó hozzáfér az előfizetésbe tartozó anyagokhoz, a heti online Q&amp;A-hoz és a zárt közösséghez. Az előfizetés bármikor
        lemondható a „Saját tanulás” oldalon („Előfizetés kezelése”); a lemondás a már kifizetett időszak végén lép hatályba, addig a hozzáférés megmarad.
        Hűségidő nincs. Az előfizetés megszűnésével az előfizetésbe tartozó, külön meg nem vásárolt anyagokhoz és a közösséghez való hozzáférés megszűnik.
        Az elállási jogra a 6. pont digitális tartalomra vonatkozó szabályai irányadók.
      </p>

      <h2>8. Mentorprogram</h2>
      <p>
        A mentorprogram {formatHuf(ACADEMY_PRICES.mentor)} díjért 10 online konzultációs órát tartalmaz, egy vagy legfeljebb két, a jelentkezéskor kiválasztott
        témakörben (10 óra egy témára, vagy 2×5 óra két témára). <strong>A díj kizárólag a konzultációs órákat tartalmazza</strong>; egyedi fejlesztést,
        testreszabott rendszer megépítését nem. A konzultációk videóhívásban zajlanak; az időpontokat a Felek a jelentkezés, illetve a vásárlás után
        közösen egyeztetik. A mentorprogramra jelentkezni fizetés nélkül is lehet: a jelentkezés nem keletkeztet fizetési kötelezettséget, a szerződés ilyenkor
        a díj megfizetésével jön létre. A konzultáció eredménye a Felhasználó saját munkáján is múlik, ezért konkrét üzleti eredményt a Szolgáltató nem garantál.
      </p>

      <p>
        <strong>Időpont-módosítás:</strong> a lefoglalt időpont legkésőbb 48 órával a kezdése előtt, e-mailben díjmentesen áthelyezhető egy közösen
        egyeztetett új időpontra. Az alkalom lemondására és a díj visszatérítésére nincs lehetőség (a fogyasztót megillető elállási jog ezt nem érinti). 48
        órán belüli módosítás vagy meg nem jelenés esetén az alkalom megtartottnak minősül. Ha a Szolgáltató kénytelen egy időpontot módosítani, új időpontot
        ajánl fel, többletköltség nélkül.
      </p>

      <h2>9. Vállalati oktatás</h2>
      <p>
        A vállalati oktatás cégeknek, szervezeteknek szól (nem fogyasztói szerződés). Formái:
      </p>
      <ul>
        <li><strong>Céges workshop:</strong> 1 nap, 8 óra intenzív képzés, létszámtól függetlenül 1–15 fős csapatnak, bruttó 245 000 Ft, online vagy a megrendelő helyszínén.</li>
        <li><strong>Bevezetési program:</strong> 4 órás blokkokban, heti 1–2 alkalommal, bruttó 30 000 Ft óradíjért (egy 4 órás blokk bruttó 120 000 Ft).</li>
      </ul>
      <p>
        A Weboldalon küldött jelentkezés nem keletkeztet fizetési kötelezettséget. A szerződés a Szolgáltató írásbeli (e-mailes) visszaigazolásával és az
        időpont egyeztetésével jön létre; a díjat a Szolgáltató számla alapján kéri, a Felek eltérő írásbeli megállapodása elsőbbséget élvez a jelen ÁSZF-fel
        szemben. Helyszíni képzés esetén az esetleges utazási költségekről a Felek előre megállapodnak. A képzés során a megrendelő által átadott
        dokumentumokat a Szolgáltató bizalmasan kezeli, és kizárólag a képzéshez használja.
      </p>

      <p>
        <strong>Időpont-módosítás:</strong> a lefoglalt képzési nap vagy blokk legkésőbb 48 órával a kezdése előtt, e-mailben díjmentesen áthelyezhető egy közösen
        egyeztetett új időpontra. A képzés lemondására és a díj visszatérítésére nincs lehetőség 48
        órán belüli módosítás vagy meg nem jelenés esetén az alkalom megtartottnak minősül. Ha a Szolgáltató kénytelen egy időpontot módosítani, új időpontot
        ajánl fel, többletköltség nélkül.
      </p>

      <h2>10. Felhasználási jog</h2>
      <p>
        A Felhasználó a megvásárolt tartalmat kizárólag saját, személyes (cégnél: a saját szervezetén belüli) tanulására használhatja. A videók, szövegek és
        sablonok letöltése (a kifejezetten letölthetőnek jelölt anyagok kivételével), másolása, rögzítése, továbbadása, nyilvános megosztása,
        továbbértékesítése vagy oktatási célú felhasználása tilos. A kapott sablonokból és skillekből a Felhasználó saját vállalkozása számára készíthet
        anyagokat. Jogsértés esetén a Szolgáltató a fiókot felfüggesztheti.
      </p>

      <h2>11. Zárt közösség</h2>
      <p>
        A közösség a tagok számára elérhető felület. A Felhasználó felel az általa közzétett tartalomért (bejegyzés, hozzászólás, kép); tilos jogsértő,
        sértő, megtévesztő, reklám- vagy kéretlen tartalom, és mások személyes adatainak engedély nélküli közzététele. A Szolgáltató a szabályokat sértő
        tartalmat értesítés nélkül eltávolíthatja, súlyos vagy ismételt jogsértés esetén a hozzáférést felfüggesztheti. Jogsértő tartalmat a{' '}
        <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> címen lehet bejelenteni.
      </p>

      <h2>12. AI segítő</h2>
      <p>
        Az AI segítő mesterséges intelligencia (az Anthropic Claude modellje) segítségével válaszol a kurzusokkal és a bemutatott eszközök használatával
        kapcsolatos kérdésekre. A válaszok automatikusan készülnek, tévedhetnek vagy elavultak lehetnek, ezért fontos döntés előtt ellenőrizni kell őket; a
        Szolgáltató a válaszok helyességéért nem vállal felelősséget. A használat napi kerethez kötött. A csevegőbe ne írj személyes vagy érzékeny adatot
        (pl. jelszót, bankkártyaszámot).
      </p>

      <h2>13. Felelősség</h2>
      <p>
        A kurzusok és képzések oktatási célú, általános információkat tartalmaznak; konkrét üzleti eredményt a Szolgáltató nem garantál. A bemutatott külső
        eszközök (pl. Claude, Canva, Meta, Google) felülete, működése és díjai a Szolgáltatótól függetlenül változhatnak. A Szolgáltató törekszik a Weboldal
        folyamatos működésére, de a karbantartásból vagy külső szolgáltatók hibájából eredő átmeneti elérhetetlenségért nem felel.
      </p>

      <h2>14. Hibás teljesítés</h2>
      <p>
        Ha a megvásárolt digitális tartalom vagy szolgáltatás nem felel meg a leírásnak vagy nem működik, a Felhasználó jogszabály szerint kérheti a hiba
        kijavítását; ha ez nem lehetséges vagy nem történik meg észszerű időn belül, árleszállítást kérhet vagy elállhat a szerződéstől. A hibát a{' '}
        <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> címen lehet jelezni.
      </p>

      <h2>15. Panaszkezelés, jogorvoslat</h2>
      <p>
        Panaszodat e-mailben a <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> címre vagy postán a székhelyre küldheted. A Szolgáltató a panaszt
        legkésőbb 30 napon belül írásban, érdemben megválaszolja, és a panaszt és a választ 5 évig megőrzi. Ha a panasz rendezése nem sikerül, fogyasztóként az
        alábbiakhoz fordulhatsz:
      </p>
      <ul>
        <li>
          Békéltető testület: <Fill v={COMPANY.conciliationBody} /> (1119 Budapest, Etele út 59–61. II. em. 240.; e-mail: pmbekelteto@pmkik.hu). A fogyasztó a
          lakóhelye szerinti testülethez is fordulhat; lista: <a href="https://bekeltetes.hu" target="_blank" rel="noreferrer">bekeltetes.hu</a>.
        </li>
        <li>Fogyasztóvédelmi hatóság: a lakóhely szerint illetékes kormányhivatal (<a href="https://fogyasztovedelem.kormany.hu" target="_blank" rel="noreferrer">fogyasztovedelem.kormany.hu</a>).</li>
        <li>Bíróság: a polgári perrendtartás szabályai szerint.</li>
      </ul>

      <h2>16. Adatkezelés</h2>
      <p>A személyes adatok kezeléséről az <Link href="/adatvedelem">Adatkezelési tájékoztató</Link> rendelkezik.</p>

      <h2>17. Záró rendelkezések</h2>
      <p>
        A jelen ÁSZF-ben nem szabályozott kérdésekben a magyar jog, különösen a Polgári Törvénykönyv (2013. évi V. törvény), az elektronikus kereskedelmi
        szolgáltatásokról szóló 2001. évi CVIII. törvény, a fogyasztóvédelemről szóló 1997. évi CLV. törvény és a 45/2014. (II. 26.) Korm. rendelet az irányadó.
        A Szolgáltató az ÁSZF-et egyoldalúan módosíthatja; a módosítás a Weboldalon való közzététellel lép hatályba, és a már megkötött szerződéseket nem érinti.
      </p>

      <h2 id="elallasi-minta">Melléklet: elállási nyilatkozat-minta</h2>
      <p className="muted" style={{ fontSize: 14 }}>(Csak az elállási szándék esetén töltsd ki és küldd vissza – e-mailben is megfelel.)</p>
      <div className="notice" style={{ whiteSpace: 'pre-line', fontSize: 15 }}>
        {`Címzett: ${COMPANY.name}, ${COMPANY.seat}, ${COMPANY.email}

Alulírott kijelentem, hogy gyakorlom elállási jogomat az alábbi termék / szolgáltatás adásvételére irányuló szerződés tekintetében:
……………………………………………
A szerződés megkötésének időpontja: …………………
A fogyasztó neve: …………………
A fogyasztó címe: …………………
A fogyasztó aláírása (kizárólag papíron tett nyilatkozat esetén): …………………
Kelt: …………………`}
      </div>
    </LegalPage>
  );
}
