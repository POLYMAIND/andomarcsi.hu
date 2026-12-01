// Feliratkozások, regisztrációk, ingyenes letöltések továbbítása külső rendszerbe (PolyOS).
// POLYOS_WEBHOOK_URL: ide küldünk minden új eseményt JSON-ben (POST). Az „event” mező mondja meg, honnan jött.
// POLYOS_WEBHOOK_SECRET: opcionális, X-Webhook-Secret fejlécben megy át.
export type WaitlistEvent =
  | {
      event: 'waitlist.signup';
      email: string;
      name: string | null;
      course: { id: string; slug: string; title: string };
      consent_at: string;
      source: string;
    }
  | { event: 'newsletter.signup'; email: string; name: string | null; consent_at: string; source: string }
  // Új fiók az andormarcsi.hu-n (első belépéskor küldjük, egyszer).
  | { event: 'user.registered'; email: string; name: string | null; registered_at: string; source: 'andormarcsi.hu' }
  // Ingyenes kurzus felvétele a „Saját tanulás” listába.
  | { event: 'course.free_enroll'; email: string; name: string | null; course: { id: string; slug: string; title: string }; enrolled_at: string; source: 'andormarcsi.hu' }
  // Ingyenes anyag letöltése (e-mail megadásával). newsletter: kért-e hírlevelet is.
  | {
      event: 'resource.download';
      email: string;
      name: string | null;
      resource: { id: string; slug: string; title: string };
      newsletter: boolean;
      consent_at: string;
      source: string;
    }
  // Külső forrásból (pl. Polysuli) beküldött feliratkozó.
  | { event: 'external.signup'; email: string; name: string | null; source: string; list: string | null; consent_at: string | null }
  | { event: 'mentor.application'; email: string; name: string; phone: string | null; business: string; consent_at: string; source: string }
  // Vállalati oktatás – jelentkezés (Céges workshop / Bevezetési program) a /vallalati-oktatas oldalról.
  | { event: 'company.application'; email: string; name: string; company: string; program: string; program_label: string; team_size: string; message: string; consent_at: string; source: string };

export async function forwardToPolyos(payload: WaitlistEvent | { event: 'ping'; source: string }): Promise<{ ok: boolean; status: number; body: string } | null> {
  const url = process.env.POLYOS_WEBHOOK_URL;
  if (!url) return null;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.POLYOS_WEBHOOK_SECRET ? { 'X-Webhook-Secret': process.env.POLYOS_WEBHOOK_SECRET } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(4000),
    });
    const body = (await res.text().catch(() => '')).slice(0, 300);
    // Eddig a PolyOS válaszát nem néztük: egy elutasítás (pl. elavult kód → 401) csendben elveszett. Most naplózzuk.
    if (!res.ok) console.error('PolyOS webhook elutasította', payload.event, res.status, body);
    return { ok: res.ok, status: res.status, body };
  } catch (err) {
    // A feliratkozás az adatbázisban így is megvan – az adminból CSV-ben exportálható.
    console.error('PolyOS webhook hiba', err);
    return { ok: false, status: 0, body: String(err).slice(0, 300) };
  }
}
