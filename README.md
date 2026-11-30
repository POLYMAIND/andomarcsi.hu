# andormarcsi.hu – oktatási platform

Workshop-landing + videós tudástár (YouTube-leckék), tanulói dashboard, admin felület,
Stripe fizetés: egyedi kurzusvásárlás és **havidíjas tagság (19 900 Ft/hó: minden anyag + heti Q&A + zárt közösség)**.

**Stack:** Next.js 16 (App Router) · Supabase (belépés + Postgres + RLS) · Stripe Checkout / Billing · Vercel

## Funkciók

| Rész | Útvonal | Mit tud |
|---|---|---|
| Főoldal | `/` | A Claude Design dizájn; a tudástár blokk élő kurzusokat mutat |
| PolySuli | `/polysuli` | Kész AI-skillek vállalkozóknak, témák szerinti mátrixban (sor = téma, oszlop = mélység: ingyenes → zsebcsomag → skill-anyag); lépcsők: (ingyenes kóstoló 0 Ft → zsebcsomag 990 Ft → skill-anyag 9 990 Ft → Skill modul 39 900 Ft → tagság 19 900 Ft/hó → mentorprogram 249 000 Ft, jelentkezéssel), 6 skill-anyag, oktatási piramis + szintfelmérő teszt. A kurzusok POLYSULI jelvényt kapnak. `/polyakademia` és `/claude-tanfolyamok` → ide irányít |
| Tudástár | `/kurzusok` | Kurzuslista, „legújabb anyagok”, „+N új” jelvények |
| Kurzus | `/kurzusok/[slug]` | Tananyag, ingyenes előzetes leckék, vásárlás / előfizetés |
| Lecke | `/kurzusok/[slug]/[id]` | YouTube lejátszó (youtube-nocookie), „Kész vagyok vele”, előző/következő |
| Előfizetés | `/elofizetes` | Havi csomag vs. egyedi kurzusok |
| Belépés | `/belepes` | Jelszó nélküli, e-mailes belépő link (egyben regisztráció) |
| Dashboard | `/dashboard` | Haladás, „folytasd ahol abbahagytad”, heti új anyagok, számlák, előfizetés kezelése (Stripe portál) |
| Admin | `/admin` | Bevétel (előfizetés + eladás), felhasználók, **heti ritmus grafikon**, ütemezett anyagok |
| Ingyenes anyagok | `/ingyenes`, `/ingyenes/[slug]` | E-mail címért letölthető anyagok (link csak beküldés után), opcionális hírlevél-feliratkozással |
| Kapcsolatok (admin) | `/admin/kapcsolatok` | **Közös lista**: regisztrálók, hírlevél, értesítés, ingyenes kurzus, letöltők, külső források (Polysuli) – e-mail szerint összefésülve, CSV |
| Ingyenes anyagok (admin) | `/admin/letoltesek` | Anyagok felvétele / szerkesztése, letöltők listája |
| Kurzus szerkesztő | `/admin/kurzusok/[id]` | Kurzus adatai, leckék YouTube linkkel, **ütemezett megjelenés**, kézi hozzáférés |

### Hozzáférési szabályok (Postgres RLS – nem csak a felületen)

- A lecke **címe** publikus, a **YouTube-azonosító** (`lesson_videos`) csak jogosultnak jön le az adatbázisból.
- Jogosult: admin · ingyenes kurzus · megvásárolt kurzus · aktív előfizetés (ha a kurzus „benne van az előfizetésben”) · előzetes lecke.
- Ütemezett lecke (`published_at` a jövőben) csak adminnak látszik, a megadott időpontban magától megjelenik.
- Tipp: a YouTube-on a videókat **„Nem listázott”** láthatósággal töltsd fel.

## Beüzemelés

1. **Supabase projekt** → SQL Editorban futtasd: `supabase/migrations/20261002000000_init.sql`, majd (opcionálisan) `supabase/seed.sql`.
   - Authentication → URL Configuration: Site URL = az oldal címe, Redirect URL: `https://andormarcsi.hu/auth/callback`.
   - Lépj be egyszer az oldalon, majd tedd magad adminná:
     `update profiles set is_admin = true where email = 'te@email.hu';`
2. **Stripe**
   - API kulcs: `STRIPE_SECRET_KEY`.
   - Webhook végpont: `https://andormarcsi.hu/api/stripe/webhook`, események:
     `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
     `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted` → `STRIPE_WEBHOOK_SECRET`.
   - Customer portal bekapcsolása (Settings → Billing → Customer portal) a lemondáshoz/kártyacseréhez.
   - PolySuli: futtasd a `supabase/migrations/20261104000000_polyakademia.sql`-t is.
   - Zsebkurzus: futtasd a `supabase/migrations/20261104010000_zsebkurzus.sql`-t is. A zsebkurzus saját, 990 Ft-os kurzussor (`pocket_for` → a tanfolyam); a letöltési linket a kurzusszerkesztőben add meg, majd állítsd „Elérhető”-re.
   - Ingyenes anyagok és zsebkurzusok a terv szerint: `supabase/migrations/20261104020000_polysuli_csomagok.sql`. A 0 Ft-os csomag ingyenes anyag (belépéssel letölthető), a 990 Ft-os zsebkurzus.
   - PolySuli aloldal (lépcsőház, 6 skill-anyag, Skill modul, mentor-jelentkezés): `supabase/migrations/20261104030000_polyakademia_aloldal.sql`. Tagoknak a Q&A linkje: `NEXT_PUBLIC_MEMBER_QA_URL`. Mentor-jelentkezések: `/admin/mentor`.
   - Ingyenes anyagok online (regisztrációhoz kötve): `supabase/migrations/20261112000000_ingyenes_anyagok_online.sql` – `course_guides` tábla (az anyag szövege, csak belépett jogosult olvashatja), a letöltési link is csak belépve jön le, és a 3 ingyenes anyag tartalma. Az anyag szövegét az adminban, a kurzus „Online tananyag” mezőjében lehet szerkeszteni.
   - Közösség (`/kozosseg` – kérdések, „Munkáim” galéria, kurzusonkénti témák): `supabase/migrations/20261115000000_kozosseg.sql`. Belépni az admin, az aktív tag és a fizetős kurzust vett / kézi hozzáférést kapott tanuló tud. A képek és videók a privát `community` tárhelyre kerülnek (videóhoz futtasd a `20261116000000_kozosseg_video.sql`-t is: MP4/MOV/WebM, max. 50 MB). E-mail értesítéshez: `RESEND_API_KEY`, `EMAIL_FROM` (ha nincs megadva, nem megy ki levél).
   - Időszakos akció (pl. bevezető ár egy dátumig): `supabase/migrations/20261116010000_idoszakos_akcio.sql`, majd az adminban Kurzus → „Időszakos akció” (akciós ár vagy %, kezdet, vég, címke). A lejáratkor magától visszaáll a rendes ár, a fizetésnél is.
   - Vélemények (a tanulók a kurzusoldalon értékelnek, hozzájárulással posztokhoz is): `supabase/migrations/20261116020000_velemenyek.sql`. Kezelés, posztba másolás és CSV: `/admin/velemenyek`.
   - Kapcsolódó anyagok (a kurzusoldal „Amire még szükséged lehet” része, a végén a tagsággal): `supabase/migrations/20261116040000_kapcsolodo_anyagok.sql`, majd az adminban Kurzus → „Kapcsolódó anyagok”.
   - Közösség 2.0 – Sikerfal (oldalsáv terekkel, olvasatlan-számlálók, profilok, @említés, link-előnézet, címkék, szűrők, egyszintű válaszok, „Megoldva” és legjobb válasz, értesítések, jelentés/tiltás, Mentor jelvény): `supabase/migrations/20261116050000_kozosseg_v2.sql` (a `kozosseg.sql` után; többször is futtatható). E-mail: `BREVO_API_KEY` (vagy `RESEND_API_KEY`) + `EMAIL_FROM` hitelesített domainnel; napi összefoglaló: `CRON_SECRET` (Vercel Cron, `vercel.json`). Videó max. 100 MB – a Supabase Storage globális feltöltési korlátját is legalább 100 MB-ra kell állítani. Moderálás, tiltás, moderátorok, Linkek tér URL-jei: `/admin/kozosseg`.
   - Az előfizetés ára alapból kódból jön (19 900 Ft/hó); ha Stripe-ban saját Price-t hozol létre, add meg: `STRIPE_SUBSCRIPTION_PRICE_ID`.
3. **Környezeti változók**: lásd `.env.example` (Vercelen: Project → Settings → Environment Variables).
4. `npm install && npm run dev`

### Kapcsolatok összegyűjtése (PolyOS + külső források)

- **PolyOS felé** (`POLYOS_WEBHOOK_URL`): minden új esemény JSON-ben megy, az `event` mező szerint:
  `user.registered` (új fiók, első belépéskor), `newsletter.signup`, `waitlist.signup`, `course.free_enroll`, `resource.download`, `external.signup`.
  A migráció előtti felhasználókat egyszer a `/admin/kapcsolatok` CSV-jével kell importálni.
- **Külső források befelé** (pl. Polysuli): állítsd be a `CONTACTS_INGEST_SECRET`-et, és a Polysuli küldje a feliratkozóit ide:

  ```
  POST https://andormarcsi.hu/api/contacts/ingest
  Authorization: Bearer <CONTACTS_INGEST_SECRET>
  Content-Type: application/json

  {"source": "polysuli", "email": "valaki@pelda.hu", "name": "Valaki", "list": "hirlevel", "consent_at": "2026-11-27T10:00:00Z"}
  ```

  Régi feliratkozók egyszeri áttöltése: `{"source": "polysuli", "contacts": [{"email": "..."}, ...]}` (max. 500 / kérés).
  A válasz: `{ ok, received, added, duplicates, rejected }`. Ugyanaz a cím ugyanabból a forrásból csak egyszer kerül be.
- **Polysuli (WordPress)**: a PolyOS for WordPress bővítmény (1.8.0+) → Vezérlőpult → PolyOS → *Közös kapcsolatlista*:
  végpont `https://andormarcsi.hu/api/contacts/ingest`, kulcs = `CONTACTS_INGEST_SECRET`, forrás = `polysuli`.
  Ettől minden új `[polyos_newsletter]` feliratkozó ide is megérkezik (a PolyOS által elfogadottak közül).
- **Régi feliratkozók egyszeri áttöltése**: `/admin/kapcsolatok` → *Külső lista importálása (CSV)* (pl. a PolyOS-ből exportált lista).
  Ezeket nem küldjük vissza a PolyOS-be, mert onnan jönnek.

Az előfizetés kikapcsolható, amíg kevés a videó: `NEXT_PUBLIC_SUBSCRIPTION_ENABLED=false`.

## Parancsok

- `npm run dev` – fejlesztői szerver
- `npm run build` – éles build
- `npm run lint` – TypeScript ellenőrzés
- `npm test` – egységtesztek (YouTube link felismerés, Ft formázás, budapesti időzóna)
