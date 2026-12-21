import type { Metadata } from 'next';
import Link from 'next/link';
import { PixelEvent } from '@/components/PixelEvent';
import { SiteNav } from '@/components/SiteNav';
import { getCurrentUser } from '@/lib/auth';
import { fulfillCheckoutSession } from '@/lib/fulfillment';
import { guestEmail, isGuestSession } from '@/lib/guest-checkout';
import { stripe } from '@/lib/stripe';
import { KOSTOLO } from '@/lib/kostolo';
import { loadWorkshop } from '@/lib/workshops';
import { createAdminClient } from '@/lib/supabase/server';
import { withStart } from '@/lib/types';
import { gaItemId, gaServerHandles } from '@/lib/ga';

export const metadata: Metadata = { title: 'Sikeres fizetés', robots: { index: false, follow: false } };

// A webhook is rögzíti a vásárlást; itt azonnal is lezárjuk, hogy ne kelljen várni rá.
export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  const { user } = await getCurrentUser();
  let ok = false;
  let courseSlug: string | null = null;
  let isSub = false;
  let mentor = false;
  let kostolo = false;
  let workshop: { name: string; path: string; when: string } | null = null;
  let preorder = false;
  let pocket = false;
  let purchaseValue = 0;
  let purchaseCurrency = 'HUF';
  let gaItem = 'vasarlas';
  let gaInBrowser = true; // a GA4 purchase-t a webhook küldi, ha a pénztár indításakor megvolt a _ga süti (lib/ga.ts)
  let guestMail: string | null = null; // vendégvásárlás: erre a címre készült / ehhez került a fiók

  if (session_id && /^cs_[A-Za-z0-9_]+$/.test(session_id)) {
    try {
      const session = await stripe().checkout.sessions.retrieve(session_id);
      const owner = session.metadata?.user_id ?? session.client_reference_id;
      const guest = isGuestSession(session);
      if (guest) guestMail = guestEmail(session);
      mentor = session.metadata?.plan === 'mentor';
      kostolo = session.metadata?.plan === 'kostolo';
      const isWorkshop = session.metadata?.plan === 'workshop';
      if (((user && owner === user.id) || guest || mentor || kostolo || isWorkshop) && (session.payment_status === 'paid' || session.payment_status === 'no_payment_required' || session.status === 'complete')) {
        await fulfillCheckoutSession(session);
        ok = true;
        if (isWorkshop && session.metadata?.workshop_id) {
          const w = await loadWorkshop({ id: session.metadata.workshop_id }, { drafts: true });
          workshop = w ? { name: w.name, path: w.path, when: `${w.dateLabel}, ${w.timeLabel} · ${w.venue}` } : { name: session.metadata.workshop_name ?? 'workshop', path: '/', when: '' };
        }
        isSub = session.mode === 'subscription';
        // A Stripe a HUF-ot fillérben adja vissza (lásd hufToStripe).
        purchaseValue = (session.amount_total ?? 0) / 100;
        purchaseCurrency = (session.currency ?? 'huf').toUpperCase();
        if (session.metadata?.course_id) {
          const { data } = await createAdminClient().from('courses').select('slug, coming_soon, starts_at, pocket_for').eq('id', session.metadata.course_id).maybeSingle();
          courseSlug = data?.slug ?? null;
          preorder = !!data && withStart(data).coming_soon;
          pocket = !!data?.pocket_for;
        }
        gaItem = gaItemId(session, courseSlug);
        gaInBrowser = !gaServerHandles(session);
      }
    } catch {
      ok = false;
    }
  }

  return (
    <div className="page">
      <SiteNav />
      <section className="card stack" style={{ '--gap': '18px', maxWidth: 720, margin: '0 auto', width: '100%' } as React.CSSProperties}>
        {ok ? (
          <>
            <PixelEvent
              event={isSub ? 'Subscribe' : 'Purchase'}
              params={{ value: purchaseValue, currency: purchaseCurrency, content_ids: [gaItem], content_type: 'product' }}
              gaPurchase={gaInBrowser}
              eventId={session_id}
              once={session_id}
            />
            <div className="eyebrow">Sikeres fizetés</div>
            {workshop ? (
              <>
                <h1 className="h2">Megvan a helyed! 🎉</h1>
                <p className="lead">Köszönöm! A helyed végleges a(z) {workshop.name} workshopon{workshop.when ? ` (${workshop.when})` : ''}. Küldtem egy visszaigazoló e-mailt a részletekkel, a számlát külön levélben kapod.</p>
                <div className="row"><Link href={workshop.path} className="btn">Vissza a workshop oldalára</Link></div>
              </>
            ) : kostolo ? (
              <>
                <h1 className="h2">Megvan a helyed a Claude-kóstolón! 🍕</h1>
                <p className="lead">Köszönöm! Küldtem egy visszaigazoló e-mailt a részletekkel, a számlát külön levélben kapod. {KOSTOLO.dateOn[0].toUpperCase() + KOSTOLO.dateOn.slice(1)} {KOSTOLO.arrival}-től várlak a Pizzabarban.</p>
                <div className="row"><Link href="/claude-kostolo" className="btn">Vissza a Claude-kóstoló oldalára</Link></div>
              </>
            ) : mentor ? (
              <>
                <h1 className="h2">Köszönöm! Indulhat a mentorprogram. 🎉</h1>
                <p className="lead">Hamarosan e-mailben keresni foglak, és egyeztetjük a 10 online óra időpontjait. A számlát e-mailben küldjük.</p>
                <div className="row"><Link href="/polysuli" className="btn">Vissza a PolySulira</Link></div>
              </>
            ) : (<>
            <h1 className="h2">Köszönöm! Indulhat a tanulás. 🎉</h1>
            <p className="lead">
              {isSub ? 'Az előfizetésed aktív – minden videóhoz hozzáférsz.' : preorder ? 'Az előrendelésed rögzítve! A kurzus indulásakor azonnal hozzáférsz, erről e-mailt is küldök.' : pocket ? 'A zsebkurzus a tiéd – a kurzusoldalon letöltheted a csomagot, és bármikor újra letöltheted.' : 'A kurzus mostantól a tiéd, bármikor visszanézheted.'} A számlát e-mailben
              küldjük.
            </p>
            {guestMail && !user && (
              <div className="notice ok">
                A fiókodat a <strong>{guestMail}</strong> címre hoztam létre, és oda küldtem egy belépő linket is – később azzal bármikor visszajössz. Jelszót a belépés után állíthatsz be.
              </div>
            )}
            <div className="row">
              {guestMail && !user ? (
                <a href={`/api/checkout/belepes?session_id=${encodeURIComponent(session_id ?? '')}`} className="btn">{pocket ? 'Belépek és letöltöm' : 'Belépek és kezdem a kurzust →'}</a>
              ) : (
                <>
                  {courseSlug && <Link href={`/kurzusok/${courseSlug}`} className="btn">{pocket ? 'Letöltés' : 'Kurzus megnyitása'}</Link>}
                  <Link href="/dashboard" className={courseSlug ? 'btn light' : 'btn'}>Saját tanulás</Link>
                </>
              )}
            </div>
            </>)}
          </>
        ) : (
          <>
            <div className="eyebrow">Fizetés feldolgozása</div>
            <h1 className="h2">Még dolgozunk rajta…</h1>
            <p className="lead">Ha a fizetés sikeres volt, pár percen belül megjelenik a dashboardodon. Ha nem, írj nekem: hello@andormarcsi.hu</p>
            <Link href="/dashboard" className="btn" style={{ alignSelf: 'flex-start' }}>Saját tanulás</Link>
          </>
        )}
      </section>
    </div>
  );
}
