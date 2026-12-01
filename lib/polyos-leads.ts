// PolyOS pipeline: leadek beküldése a PolyOS lead-végpontjára (POST { lead: { name, email, phone, source } }).
// Megj.: a PolyOS a forrást „Website”-ra állítja; a részletek (anyag, program, témakör) a note mezőben maradnak meg.
// A végpont címe (connector_id + tenant_id) környezeti változóban van, pipeline-onként:
//   POLYOS_LEAD_URL_MENTOR    – mentorprogram (/mentorprogram)
//   POLYOS_LEAD_URL_WORKSHOP  – vállalati oktatás: Céges workshop
//   POLYOS_LEAD_URL_BEVEZETES – vállalati oktatás: Bevezetési program
//   POLYOS_LEAD_URL_FELIRATKOZOK – feliratkozók: minden ingyenes anyag és minden hírlevél-feliratkozás
// Ha egy pipeline címe nincs beállítva, az a lead csendben kimarad (az adatbázisban és az e-mailben így is megvan).
export type Pipeline = 'mentor' | 'workshop' | 'bevezetes' | 'feliratkozok';
const URLS: Record<Pipeline, string | undefined> = {
  mentor: process.env.POLYOS_LEAD_URL_MENTOR,
  workshop: process.env.POLYOS_LEAD_URL_WORKSHOP,
  bevezetes: process.env.POLYOS_LEAD_URL_BEVEZETES,
  feliratkozok: process.env.POLYOS_LEAD_URL_FELIRATKOZOK,
};

export type Lead = { name: string; email: string; phone?: string | null; source: string; note?: string; company?: string };

export async function sendPolyosLead(pipeline: Pipeline, lead: Lead): Promise<void> {
  const url = URLS[pipeline];
  if (!url) return;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // A végpont a name/email/phone/source mezőket használja; a megjegyzés és a cég plusz adatként megy.
      body: JSON.stringify({ lead: { name: lead.name, email: lead.email, phone: lead.phone ?? '', source: lead.source, note: lead.note ?? '', company: lead.company ?? '' } }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error('PolyOS lead elutasítva', pipeline, res.status, (await res.text().catch(() => '')).slice(0, 300));
  } catch (err) {
    console.error('PolyOS lead hiba', pipeline, err);
  }
}
