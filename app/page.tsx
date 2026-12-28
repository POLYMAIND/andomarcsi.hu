import type { Metadata } from 'next';
import Link from 'next/link';
import { existsSync } from 'node:fs';
import path from 'node:path';
import type { ModuleLesson } from '@/components/CanvaKalauzSection';
import { ClaudeAlapozoSection, PROMO_VIDEO } from '@/components/ClaudeAlapozoSection';
import { JsonLd } from '@/components/JsonLd';
import { KkvHome } from '@/components/kkv/KkvHome';
import { MobileTabBar } from '@/components/MobileTabBar';
import { getCurrentUser, supabaseConfigured } from '@/lib/auth';
import { getCatalog } from '@/lib/data';
import { FOUNDATION_SLUG } from '@/lib/polyakademia';
import { graph, ORGANIZATION, PERSON } from '@/lib/seo';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: { absolute: 'Claude kisvállalkozásoknak – online képzés | Andor Marcsi' },
  description:
    'Kevesebb rutinmunka, több ügyfél: Claude kisvállalkozásoknak, programozás nélkül. 77 videólecke, hetente 2 új, kész skillek, AI-segéd – havi 14 990 Ft.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Kevesebb rutinmunka, több ügyfél – Claude KKV-knak',
    description: 'Claude kisvállalkozásoknak, kód nélkül. Marketinges háttérrel, valós céges környezetben tesztelve – Andor Marcsi.',
    url: '/',
    siteName: 'andormarcsi.hu',
    locale: 'hu_HU',
    type: 'website',
  },
};

const FOR_YOU = [
  'vállalkozó vagy, és eddig az unokaöcséd csinálta a posztjaidat (és már ő sem ér rá),',
  'hallottad, hogy „ezt ma már AI-jal csinálják”, de fogalmad sincs, melyikkel és hogyan,',
  'megnyitottad a Canvát, megijedtél, bezártad – és ez rendben van,',
  'inkább ma tanulnál meg valamit rendesen, mint hogy holnap is fizess érte valakinek,',
  '40 felett is szeretnél magabiztos lenni a gép előtt (nem, nem késő).',
];
const NOT_FOR_YOU = [
  'grafikus vagy, és a kerning szó hallatán felcsillan a szemed,',
  'egy héten belül 10 millió követőt szeretnél – én azt sem tudom, hogy kell.',
];

async function loadFoundation(): Promise<{ course: Awaited<ReturnType<typeof getCatalog>>['courses'][number] | null; lessons: ModuleLesson[] }> {
  try {
    const supabase = await createClient();
    const catalog = await getCatalog(supabase);
    const course = catalog.courses.find((c) => c.slug === FOUNDATION_SLUG) ?? null;
    if (!course) return { course: null, lessons: [] };
    const { data } = await supabase
      .from('lessons')
      .select('course_id, title, duration_min, sort_order')
      .eq('course_id', course.id)
      .lte('published_at', new Date().toISOString());
    return { course, lessons: (data ?? []) as ModuleLesson[] };
  } catch {
    return { course: null, lessons: [] }; // pl. helyi fejlesztésnél Supabase nélkül
  }
}

export default async function Home() {
  const { course: foundation, lessons: foundationLessons } = await loadFoundation();
  const { user } = supabaseConfigured() ? await getCurrentUser() : { user: null };
  // A promóvideó csak akkor jelenik meg, ha a fájl tényleg fent van (public/video).
  const hasPromo = existsSync(path.join(process.cwd(), 'public', PROMO_VIDEO.src));

  return (
    <>
      <JsonLd data={graph(ORGANIZATION, PERSON)} />
      <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>
        Claude kisvállalkozásoknak: kevesebb rutinmunka, több ügyfél – Andor Marcsi online képzése
      </h1>

      {/* Új főoldal: görgetős motion (asztali) / appszerű nézet (mobil) */}
      <KkvHome />
      <MobileTabBar loggedIn={!!user} />

      <div className="page kkv-after">
        {/* CÉGEKNEK: a vállalati AI-képzés a fő irány, ezért ez az első blokk */}
        <section id="cegeknek" className="card dark stack" style={{ '--gap': '18px' } as React.CSSProperties}>
          <div className="eyebrow">Cégeknek</div>
          <h2 className="h2">Beklódosítjuk a céged.</h2>
          <p className="lead" style={{ maxWidth: 720 }}>Vállalati AI-képzés a csapatod saját feladatain, Claude-dal. Egynapos workshop 1–15 főnek, vagy teljes bevezetés szabályzattal és közös promptkönyvtárral. Online vagy nálatok.</p>
          <div><Link href="/vallalati-oktatas" className="btn amber">Vállalati AI-képzés részletei</Link></div>
        </section>

        {/* KIEMELT: CLAUDE ALAPOZÓ VÁLLALKOZÁSOKNAK – videó, 4 rész, ár, mit kapsz */}
        <ClaudeAlapozoSection course={foundation} lessons={foundationLessons} promo={hasPromo} />

        {/* KINEK SZÓL */}
        <section id="kinek" className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))', gap: '28px 56px' }}>
          <div className="stack" style={{ '--gap': '16px' } as React.CSSProperties}>
            <div className="eyebrow">Kinek szól?</div>
            <h2 className="h2">Kinek szól ez az egész?</h2>
            <p className="lead">Neked, ha a „csak kattints rá” mondattól kiver a víz, mert nem tudod, mire.</p>
          </div>
          <div className="stack" style={{ '--gap': '28px' } as React.CSSProperties}>
            <div className="stack" style={{ '--gap': '14px' } as React.CSSProperties}>
              <h3 className="h3">Neked szól, ha…</h3>
              <ul className="fit-list">{FOR_YOU.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
            <div className="stack" style={{ '--gap': '14px' } as React.CSSProperties}>
              <h3 className="h3">Nem neked szól, ha…</h3>
              <ul className="fit-list no">{NOT_FOR_YOU.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
