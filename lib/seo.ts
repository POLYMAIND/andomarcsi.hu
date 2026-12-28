// GEO / SEO: GYIK, schema.org JSON-LD és a kurzusoldalak tényalapú GYIK-je.
// A látható GYIK és a FAQPage schema ugyanebből az adatból készül, így szóról szóra egyeznek.
import { SITE_URL } from '@/lib/config';
import { COMPANY } from '@/lib/company';
import { formatHuf } from '@/lib/format';
import type { Course } from '@/lib/types';

export type Faq = { q: string; a: string };

// Kurzusoldalak, amelyeknek egy önálló landing a fő oldaluk (ugyanaz a tartalom → oda mutat a canonical, és nincs a sitemapben).
export const COURSE_CANONICAL: Record<string, string> = { 'claude-alapozo': '/claude-alapozo' };

// A layout címsablonja „%s · andormarcsi.hu”; ha így 60 karakternél hosszabb lenne, utótag nélkül adjuk.
const TITLE_SUFFIX = ' · andormarcsi.hu';
export const seoTitle = (t: string) => (t.length + TITLE_SUFFIX.length > 60 ? { absolute: t } : t);

// Kezdőlap – minden válasz első mondata önmagában is idézhető.
export const HOME_FAQ: Faq[] = [
  { q: 'Kell hozzá bármilyen előismeret?', a: 'Nem, a kurzusok teljesen kezdőknek készültek. Ha be tudsz kapcsolni egy laptopot és megtalálod rajta a böngészőt, a többit megmutatom.' },
  { q: 'Hol lehet Canvát tanulni kezdőként, magyarul?', a: 'Az andormarcsi.hu-n a Canva Kalauz három, egyenként kb. 60–90 perces magyar nyelvű videómodulban tanítja a Canvát a teljes alapoktól: az első saját posztodtól az egységes, beütemezett Instagram-feeden át a lapozós karusszelig. A negyedik modul (weboldal, AI és extrák) külön vásárolható.' },
  { q: 'Mennyibe kerülnek a kurzusok?', a: 'Egy Canva Kalauz-modul 9 990 Ft, az első három modul csomagban 24 990 Ft (a 4. modul külön vásárolható), a PolySuliban egy zsebcsomag 990 Ft, egy skill-anyag 9 990 Ft, a Skill modul egyben (mind a hat anyag + bónuszok) 39 900 Ft, a havidíjas tagság 14 990 Ft/hó. Alanyi adómentes vagyok, így ÁFA nem jön rá.' },
  { q: 'Élő óra vagy felvett videó?', a: 'Előre felvett videók, amiket a saját tempódban nézel, bármikor és akárhányszor. Senki nem lát, ha negyedszer tekered vissza ugyanazt a részt.' },
  { q: 'Mi az a Claude, és miben más, mint a ChatGPT?', a: 'A Claude az Anthropic mesterséges intelligencia asszisztense, ami szövegírásban, e-mailekben és ajánlatokban segít. A Claude Alapozóban megtanulod úgy beállítani, hogy a saját vállalkozásod hangján írjon – nem pedig úgy, mint egy hivatali levél.' },
  { q: 'Tényleg tudok AI-jal hirdetési képet csinálni grafikus nélkül?', a: 'Igen, referenciaképből és jó utasításokkal kis vállalkozásként is készíthetsz hirdetési kreatívot. Az AI képgenerálás kurzusban megmutatom a teljes folyamatot, a feliratok javításával együtt.' },
  { q: 'Mi az a PolySuli?', a: 'A PolySuli Andor Marcsi online oktatási anyagai vállalkozóknak: kész AI-skillek (elsősorban Claude-ra) és a felépítésükhöz szükséges videós anyagok, a tartalomgyártástól az automatizációig. 990 Ft-os zsebcsomaggal is kezdheted.' },
  { q: 'Mennyi idő alatt végzek egy kurzussal?', a: 'Egy Canva-modul nagyjából 60–90 perc videó, rövid, 5–10 perces leckékre bontva, amit a saját tempódban nézel. A Claude Alapozó 2–3 óra – egy hétvége alatt kényelmesen megvan, kávészünetekkel.' },
  { q: 'Nem vagyok már túl öreg ehhez?', a: 'Nem. A célcsoportom pont azok, akik most ismerkednek a digitális eszközökkel, korhatár nélkül. Én is negyven felett tanultam meg mindent, amit tanítok.' },
];

const PERSON_ID = `${SITE_URL}/#marcsi`;
const ORG_ID = `${SITE_URL}/#org`;

// „A” / „Az” névelő magyarul (magánhangzóval kezdődő szó előtt „Az”).
export const article = (word: string) => (/^[aáeéiíoóöőuúüű]/i.test(word.trim()) ? 'Az' : 'A');

const isBeginner = (c: Pick<Course, 'level'>) => /kezdő/i.test(c.level) && !/haladó/i.test(c.level);

// Kurzusoldal H1: kurzusnév + „kezdőknek”, ha kezdő szintű és a címben még nincs benne.
// „Canva Kalauz 1. – Fedezd fel…” → „Canva Kalauz 1. kezdőknek – Fedezd fel…” (a gondolatjel előtti névhez kerül).
export function courseHeading(c: Pick<Course, 'title' | 'level'> & { pocket_for?: string | null }): string {
  if (c.pocket_for || !isBeginner(c) || /kezdő/i.test(c.title)) return c.title;
  const i = c.title.indexOf(' – ');
  return i > 0 ? `${c.title.slice(0, i)} kezdőknek${c.title.slice(i)}` : `${c.title} kezdőknek`;
}

const workloadText = (min: number) => (min < 90 ? `${min} perc` : `${String(Math.round((min / 60) * 2) / 2).replace('.', ',')} óra`);
const isoDuration = (min: number) => `PT${Math.floor(min / 60) ? `${Math.floor(min / 60)}H` : ''}${min % 60 ? `${min % 60}M` : ''}`;

// Kurzusoldal GYIK – csak az adatbázisban lévő tényekből (ár, szint, hossz, állapot).
export function courseFaq(c: Course): Faq[] {
  const name = `${article(c.title)} ${c.title}`;
  const faq: Faq[] = [];
  faq.push({
    q: 'Kell hozzá előismeret?',
    a: isBeginner(c)
      ? `Nem, ${name.charAt(0).toLowerCase() + name.slice(1)} teljesen kezdőknek készült. Lépésről lépésre, szakzsargon nélkül mutatok meg mindent.`
      : `${name} haladóbb anyag, ezért jó, ha az alapokkal már megismerkedtél. A lépéseket itt is egyenként mutatom meg.`,
  });
  faq.push({
    q: 'Mennyibe kerül?',
    a: c.price_note && c.price_huf === null
      ? `${name}: ${c.price_note.charAt(0).toLowerCase() + c.price_note.slice(1)}. Külön nem vásárolható meg.`
      : c.price_huf === null
      ? `${name} a tagság része, külön nem vásárolható meg.`
      : c.price_huf === 0
        ? `${name} ingyenes.`
        : `${name} ára ${formatHuf(c.price_huf)}, egyszeri díj, és utána korlátlan ideig hozzáférsz. Alanyi adómentes vagyok, így ÁFA nem jön rá.`,
  });
  if (c.workload_min) {
    faq.push({ q: 'Mennyi idő alatt végzek vele?', a: `${name} nagyjából ${workloadText(c.workload_min)} videó, amit a saját tempódban nézel – akár több részletben is.` });
  }
  if (c.pocket_for && c.price_huf === 0) {
    faq.push({
      q: 'Mit kapok pontosan?',
      a: `${name} egy ingyenes online útmutató: az e-mail-címed megadása után (fiók és jelszó nélkül) itt, az oldalon olvasod, a promptokat egy kattintással kimásolod, és le is töltheted.${c.coming_soon ? ' Hamarosan elérhető – kérj értesítést, és szólok.' : ''}`,
    });
    return faq;
  }
  if (c.pocket_for) {
    faq.push({
      q: 'Mit kapok pontosan?',
      a: `${name} egy letölthető csomag: kész promptok és skillek, telepítési leírással. Nincs benne videó – a fizetés után a kurzusoldalon azonnal letöltheted, és bármikor újra letöltheted.${c.coming_soon ? ' A csomag hamarosan elérhető – kérj értesítést, és szólok.' : ''}`,
    });
    return faq;
  }
  const start = c.starts_at ? new Date(c.starts_at).toLocaleDateString('hu-HU', { month: 'long', day: 'numeric', timeZone: 'Europe/Budapest' }) : null;
  faq.push({
    q: 'Élő óra vagy felvett videó?',
    a: `Előre felvett videók, amiket bármikor és akárhányszor visszanézhetsz.${c.coming_soon ? ` A kurzus hamarosan indul${start ? ` (tervezett indulás: ${start})` : ''} – kérj értesítést, és szólok, amint elérhető.` : ''}`,
  });
  return faq;
}

export function faqPage(faq: Faq[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function courseSchema(c: Course) {
  const url = `${SITE_URL}/kurzusok/${c.slug}`;
  const offers =
    c.price_huf === null
      ? undefined
      : {
          '@type': 'Offer',
          price: String(c.price_huf),
          priceCurrency: 'HUF',
          category: c.price_huf === 0 ? 'Free' : 'Paid',
          url,
          // Időszakos akció: az akciós ár a lejáratig érvényes
          ...(c.was_price_huf != null && c.sale_ends_at ? { priceValidUntil: c.sale_ends_at.slice(0, 10) } : {}),
          // „Hamarosan”: nem árusítjuk előre (nincs előrendelés), csak az indulás dátumát jelezzük.
          ...(c.coming_soon ? (c.starts_at ? { availabilityStarts: c.starts_at } : {}) : { availability: 'https://schema.org/InStock' }),
        };
  return {
    '@type': 'Course',
    '@id': `${url}#course`,
    name: c.title,
    description: c.teaser || c.subtitle || c.description,
    url,
    inLanguage: 'hu',
    educationalLevel: c.level,
    about: c.tool,
    provider: { '@id': ORG_ID },
    ...(offers ? { offers } : {}),
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'online',
      ...(c.workload_min ? { courseWorkload: isoDuration(c.workload_min) } : {}),
      ...(c.starts_at ? { startDate: c.starts_at } : {}),
    },
  };
}

export const PERSON = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Andor Marcsi',
  alternateName: 'Tőke-Andor Mária',
  jobTitle: 'Marketing- és AI-szakértő, vállalati AI-oktató',
  image: `${SITE_URL}/marcsi.png`,
  url: `${SITE_URL}/`,
  sameAs: ['https://www.instagram.com/andormarcsi/'],
  knowsAbout: ['Vállalati AI-képzés', 'AI-bevezetés cégeknél', 'Canva', 'Claude', 'AI képgenerálás', 'Social media hirdetés', 'PolyOS'],
};

export const ORGANIZATION = {
  '@type': 'EducationalOrganization',
  '@id': ORG_ID,
  name: 'andormarcsi.hu',
  legalName: COMPANY.name,
  url: `${SITE_URL}/`,
  founder: { '@id': PERSON_ID },
  email: COMPANY.email,
  logo: `${SITE_URL}/icon.png`,
  image: `${SITE_URL}/opengraph-image.png`,
  inLanguage: 'hu',
};

// Vállalati oktatás: a szolgáltatás a két programmal és áraival + morzsamenü. Az árak az oldalon látható ajánlatokból jönnek.
export function companyTrainingSchema(description: string, offers: { id: string; name: string; text: string; priceHuf: number; hourly: boolean }[]) {
  const url = `${SITE_URL}/vallalati-oktatas`;
  return [
    {
      '@type': 'Service',
      '@id': `${url}#service`,
      name: 'Vállalati AI-képzés Claude-dal',
      alternateName: ['Céges AI-képzés', 'Vállalati Claude-oktatás'],
      serviceType: 'Vállalati AI-képzés',
      description,
      url,
      image: `${SITE_URL}/ceges/vallalati-ai-kepzes.jpg`,
      provider: { '@id': ORG_ID },
      areaServed: { '@type': 'Country', name: 'Magyarország' },
      audience: { '@type': 'BusinessAudience', audienceType: 'Cégek, céges csapatok' },
      offers: offers.map((o) => ({
        '@type': 'Offer',
        name: o.name,
        description: o.text,
        url: `${url}#programok`,
        price: String(o.priceHuf),
        priceCurrency: 'HUF',
        ...(o.hourly ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: String(o.priceHuf), priceCurrency: 'HUF', unitCode: 'HUR', unitText: 'óra' } } : {}),
      })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Kezdőlap', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Vállalati AI-képzés', item: url },
      ],
    },
  ];
}

export const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });

// Meta description: a Google kb. 155 karakter után vág, ezért szóhatáron rövidítünk.
export const metaDescription = (t: string, max = 155) => (t.length <= max ? t : t.slice(0, t.lastIndexOf(' ', max - 1)).replace(/[\s,;:–-]+$/, '') + '…');

// Listaoldal (Tudástár, Ingyenes anyagok) sémája: CollectionPage + ItemList.
export const collectionPage = (name: string, path: string, items: { name: string; path: string }[]) => ({
  '@type': 'CollectionPage',
  name,
  url: `${SITE_URL}${path}`,
  mainEntity: { '@type': 'ItemList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: `${SITE_URL}${it.path}` })) },
});
