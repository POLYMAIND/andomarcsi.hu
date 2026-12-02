import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { requireAdmin } from '@/lib/auth';
import { forwardToPolyos } from '@/lib/waitlist';

export const metadata: Metadata = { title: 'PolyOS-kapcsolat' };
export const dynamic = 'force-dynamic';

// Kapcsolatpróba: egy „ping” eseményt küldünk a PolyOS webhookjára a Vercelben tárolt kóddal,
// és megmutatjuk a választ. 401 = a kód hiányzik / elavult (a PolyOS-ben cserélni kell); más = a kód elfogadva.
export default async function PolyosCheckPage() {
  await requireAdmin();
  const configured = !!process.env.POLYOS_WEBHOOK_URL;
  const hasSecret = !!process.env.POLYOS_WEBHOOK_SECRET;
  const r = configured ? await forwardToPolyos({ event: 'ping', source: 'admin-kapcsolatproba' }) : null;
  const legacyOn = process.env.POLYOS_LEGACY_WEBHOOK === 'on';
  const pipelines = [['Mentorprogram', 'POLYOS_LEAD_URL_MENTOR'], ['Céges workshop', 'POLYOS_LEAD_URL_WORKSHOP'], ['Bevezetési program', 'POLYOS_LEAD_URL_BEVEZETES'], ['Feliratkozók', 'POLYOS_LEAD_URL_FELIRATKOZOK']].map(([n, k]) => [n, !!process.env[k]] as const);
  const secretBad = r?.status === 401 || r?.status === 403;
  const verdict = !configured
    ? ['err', 'Nincs beállítva a POLYOS_WEBHOOK_URL a Vercelben – semmi nem megy át a PolyOS-be.']
    : !r || r.status === 0
      ? ['err', 'A PolyOS nem válaszolt (időtúllépés vagy hálózati hiba).']
      : secretBad
        ? ['err', 'A PolyOS elutasította a kódot: a Vercelben tárolt POLYOS_WEBHOOK_SECRET hiányzik vagy elavult. Másold be a PolyOS-ből (Marketing e-mail → Weboldal-feliratkozások) az andormarcsi.hu fiók kódját, és élesítsd újra az oldalt.']
        : ['ok', 'A PolyOS elfogadta a kódot – a kapcsolat él. Ha mégsem látszanak a feliratkozók, a PolyOS oldalon kell javítani (egységhez rendelés, forrás megtartása).'];

  return (
    <div className="page">
      <SiteNav />
      <div className="row between" style={{ padding: '0 8px' }}>
        <Link href="/admin" className="tag">← Admin</Link>
      </div>
      <section className="card stack" style={{ '--gap': '16px' } as React.CSSProperties}>
        <div className="eyebrow">Admin · integráció</div>
        <h1 className="h2">PolyOS-kapcsolat</h1>
        <div className={`notice ${verdict[0]}`}>{verdict[1]}</div>
        <div className="table-wrap">
          <table className="table">
            <tbody>
              {pipelines.map(([n, ok]) => <tr key={n}><td>Pipeline: {n}</td><td>{ok ? 'bekötve' : 'nincs beállítva'}</td></tr>)}
              <tr><td>Régi webhook (duplikált leadek)</td><td>{legacyOn ? 'BEKAPCSOLVA' : 'kikapcsolva'}</td></tr>
              <tr><td>Webhook-cím beállítva</td><td>{configured ? 'igen' : 'nem'}</td></tr>
              <tr><td>Titkos kód beállítva</td><td>{hasSecret ? 'igen' : 'nem'}</td></tr>
              <tr><td>Válasz státusza</td><td className="mono">{r ? r.status : '—'}</td></tr>
              <tr><td>Válasz</td><td className="mono" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{r?.body || '—'}</td></tr>
            </tbody>
          </table>
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>Az oldal minden megnyitáskor egy „ping” próbaeseményt küld – kontaktot nem hoz létre. Az elutasított események mostantól a Vercel naplójában is látszanak („PolyOS webhook elutasította”).</p>
      </section>
    </div>
  );
}
