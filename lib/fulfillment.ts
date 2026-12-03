import type Stripe from 'stripe';
import { createAdminClient } from '@/lib/supabase/server';
import { invoiceForCheckout } from '@/lib/billingo';
import { guestEmail, isGuestSession, resolveGuestUser, sendGuestLoginEmail } from '@/lib/guest-checkout';
import { stripe } from '@/lib/stripe';
import { COMPANY } from '@/lib/company';
import { SITE_URL } from '@/lib/config';
import { sendEmail } from '@/lib/email';
import { KOSTOLO } from '@/lib/kostolo';
import { loadWorkshop } from '@/lib/workshops';

// Idempotens: a webhook és a sikeres-fizetés oldal is meghívhatja ugyanarra a sessionre.
export async function fulfillCheckoutSession(session: Stripe.Checkout.Session) {
  const admin = createAdminClient();
  // Claude-kóstoló (élő workshop): a helyfoglalásnál rögzítjük a fizetést (ettől foglalt a hely), levelet küldünk, számlát állítunk ki.
  if (session.metadata?.plan === 'kostolo') {
    if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') return;
    const id = session.metadata.kostolo_inquiry_id;
    if (id) {
      const { data: row } = await admin.from('company_inquiries').select('name, company, email, message').eq('id', id).maybeSingle();
      if (row) {
        const amount = `${Math.round((session.amount_total ?? 0) / 100).toLocaleString('hu-HU')} Ft`;
        const paidLine = `[FIZETVE ${amount} · ${new Date().toLocaleDateString('hu-HU', { timeZone: 'Europe/Budapest' })} · ${session.id}]`;
        const details = row.message.replace(/^\[Fizetésre indult\]\n?/, '');
        // A „handled_at IS NULL” feltétel a zár: a webhook és a sikeres-fizetés oldal közül csak az első rögzít és küld levelet.
        const { data: first } = await admin
          .from('company_inquiries')
          .update({ message: `${paidLine}\n${details}`, handled_at: new Date().toISOString() })
          .eq('id', id)
          .is('handled_at', null)
          .select('id');
        if (first?.length) {
          await sendEmail({
            to: COMPANY.email,
            subject: `${KOSTOLO.name} – befizetett hely: ${row.name}${row.company ? ` · ${row.company}` : ''}`,
            text: `Új, befizetett helyfoglalás (${KOSTOLO.dateLabel}).\n\nNév: ${row.name}\nCég: ${row.company || '—'}\nE-mail: ${row.email}\nFizetve: ${amount}\n\n${details || '—'}\n\nA hely automatikusan foglaltra váltott, a számla kiállítása elindult.\nAdmin: ${SITE_URL}/admin/workshop/${KOSTOLO.slug}`,
          });
          await sendEmail({
            to: row.email,
            subject: `${KOSTOLO.name}: megvan a helyed`,
            text: `Szia ${row.name}!\n\nMegérkezett a fizetésed (${amount}), a helyed végleges a ${KOSTOLO.name}n. A számlát külön e-mailben kapod.\n\nMikor: ${KOSTOLO.dateLabel}, ${KOSTOLO.timeLabel} (érkezés ${KOSTOLO.arrival}-től)\nHol: ${KOSTOLO.venue}, ${KOSTOLO.venueAddress}\n\nAmit hozz magaddal: laptop töltővel, fizetős Claude-fiók (a Pro elég), három dokumentum a cégedről (árlista, bemutatkozó szöveg, pár korábbi poszt), és egy feladat, ami minden héten viszi az idődet.\n\nA részvétel nem mondható le, de a helyed átruházható: ha mégsem tudsz jönni, küldhetsz magad helyett valakit, csak írd meg előtte a nevét és az e-mail címét.\n\nHa kérdésed van, erre a levélre válaszolva elérsz.\n\nAndor Marcsi\n${COMPANY.email}`,
          });
        }
      }
    }
    await invoiceForCheckout(session);
    return;
  }
  // Az adminban meghirdetett workshopok: ugyanúgy, mint a Claude-kóstolónál – fizetés rögzítése, hely foglalása, levelek, számla.
  if (session.metadata?.plan === 'workshop') {
    if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') return;
    const id = session.metadata.inquiry_id;
    const w = session.metadata.workshop_id ? await loadWorkshop({ id: session.metadata.workshop_id }, { drafts: true }) : null;
    if (id && w) {
      const { data: row } = await admin.from('company_inquiries').select('name, company, email, message').eq('id', id).eq('program', w.program).maybeSingle();
      if (row) {
        const amount = `${Math.round((session.amount_total ?? 0) / 100).toLocaleString('hu-HU')} Ft`;
        const paidLine = `[FIZETVE ${amount} · ${new Date().toLocaleDateString('hu-HU', { timeZone: 'Europe/Budapest' })} · ${session.id}]`;
        const details = row.message.replace(/^\[Fizetésre indult\]\n?/, '');
        // A „handled_at IS NULL” feltétel a zár: a webhook és a sikeres-fizetés oldal közül csak az első rögzít és küld levelet.
        const { data: first } = await admin
          .from('company_inquiries')
          .update({ message: `${paidLine}\n${details}`, handled_at: new Date().toISOString() })
          .eq('id', id)
          .is('handled_at', null)
          .select('id');
        if (first?.length) {
          const bring = w.bring.split('\n').map((l) => l.trim()).filter(Boolean);
          await sendEmail({
            to: COMPANY.email,
            subject: `${w.name} – befizetett hely: ${row.name}${row.company ? ` · ${row.company}` : ''}`,
            text: `Új, befizetett helyfoglalás (${w.name}, ${w.dateLabel}).\n\nNév: ${row.name}\nCég: ${row.company || '—'}\nE-mail: ${row.email}\nFizetve: ${amount}\n\n${details || '—'}\n\nA hely automatikusan foglaltra váltott, a számla kiállítása elindult.\nAdmin: ${SITE_URL}/admin/workshop/${w.slug}`,
          });
          await sendEmail({
            to: row.email,
            subject: `${w.name}: megvan a helyed`,
            text: `Szia ${row.name}!\n\nMegérkezett a fizetésed (${amount}), a helyed végleges a(z) ${w.name} workshopon. A számlát külön e-mailben kapod.\n\nMikor: ${w.dateLabel}, ${w.timeLabel}${w.arrival ? `, érkezés: ${w.arrival}` : ''}\nHol: ${w.venue}${w.venueAddress ? `, ${w.venueAddress}` : ''}\n${bring.length ? `\nAmit hozz magaddal:\n${bring.map((b) => `– ${b}`).join('\n')}\n` : ''}\nA részvétel nem mondható le, de a helyed átruházható: ha mégsem tudsz jönni, küldhetsz magad helyett valakit, csak írd meg előtte a nevét és az e-mail címét.\n\nHa kérdésed van, erre a levélre válaszolva elérsz.\n\nAndor Marcsi\n${COMPANY.email}`,
          });
        }
      }
    }
    await invoiceForCheckout(session);
    return;
  }
  // Mentorprogram (szolgáltatás, nem kurzus): a jelentkezésnél rögzítjük a fizetést, és számlát állítunk ki.
  if (session.metadata?.plan === 'mentor') {
    if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') return;
    const id = session.metadata.mentor_application_id;
    if (id) {
      const { data: app } = await admin.from('mentor_applications').select('business').eq('id', id).maybeSingle();
      if (app && !app.business.startsWith('[FIZETVE')) {
        const paidLine = `[FIZETVE ${Math.round((session.amount_total ?? 0) / 100).toLocaleString('hu-HU')} Ft · ${new Date().toLocaleDateString('hu-HU', { timeZone: 'Europe/Budapest' })} · ${session.id}]`;
        await admin.from('mentor_applications').update({ business: `${paidLine} ${app.business.replace(/^\[Fizetésre indult\] /, '')}` }).eq('id', id);
      }
    }
    await invoiceForCheckout(session, session.metadata.user_id ? { userId: session.metadata.user_id } : undefined);
    return;
  }
  const guest = isGuestSession(session);
  // Vendégvásárlásnál csak sikeres fizetés után hozunk létre fiókot.
  const paid = session.payment_status === 'paid' || session.payment_status === 'no_payment_required';
  const userId = session.metadata?.user_id ?? session.client_reference_id ?? (guest && paid ? await resolveGuestUser(session) : null);
  if (!userId) return;

  const customerId = typeof session.customer === 'string' ? session.customer : session.customer?.id;
  if (customerId) await admin.from('profiles').update({ stripe_customer_id: customerId }).eq('id', userId);

  if (session.mode === 'payment') {
    // 100%-os kuponnál a Stripe 'no_payment_required' állapotot ad – ilyenkor is jár a hozzáférés.
    if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') return;
    const courseId = session.metadata?.course_id;
    if (!courseId) return;
    const { data: inserted, error } = await admin.from('enrollments').upsert(
      {
        user_id: userId,
        course_id: courseId,
        source: 'stripe',
        stripe_session_id: session.id,
        amount_huf: Math.round((session.amount_total ?? 0) / 100),
      },
      { onConflict: 'user_id,course_id', ignoreDuplicates: true },
    ).select('id');
    if (error) throw error;
    await enrollBundleContents(userId, courseId, 'stripe');
    await invoiceForCheckout(session, { userId });
    // Vendég: egyszer (az első rögzítéskor) belépő linket küldünk a kurzusra.
    const email = guestEmail(session);
    if (guest && inserted?.length && email) {
      const { data: c } = await admin.from('courses').select('slug').eq('id', courseId).maybeSingle();
      await sendGuestLoginEmail(email, c?.slug ? `/kurzusok/${c.slug}` : '/dashboard');
    }
  } else if (session.mode === 'subscription' && session.subscription) {
    const subId = typeof session.subscription === 'string' ? session.subscription : session.subscription.id;
    await syncSubscription(await stripe().subscriptions.retrieve(subId), userId);
  }
}

export async function syncSubscription(sub: Stripe.Subscription, knownUserId?: string) {
  const admin = createAdminClient();
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id;
  let userId = knownUserId ?? sub.metadata?.user_id;
  if (!userId) {
    const { data } = await admin.from('profiles').select('id').eq('stripe_customer_id', customerId).maybeSingle();
    userId = data?.id;
  }
  if (!userId) return;

  // Egy régi (lemondott) előfizetés késve érkező eseménye ne írja felül az új, aktív előfizetést.
  const { data: existing } = await admin
    .from('subscriptions')
    .select('stripe_subscription_id, status')
    .eq('user_id', userId)
    .maybeSingle();
  const isLive = (s: string) => ['active', 'trialing', 'past_due'].includes(s);
  if (existing && existing.stripe_subscription_id !== sub.id && isLive(existing.status) && !isLive(sub.status)) return;

  const periodEnd = sub.items.data.reduce<number | null>((max, it) => Math.max(max ?? 0, it.current_period_end), null);
  const { error } = await admin.from('subscriptions').upsert(
    {
      user_id: userId,
      stripe_subscription_id: sub.id,
      stripe_customer_id: customerId,
      status: sub.status,
      current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      cancel_at_period_end: sub.cancel_at_period_end,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );
  if (error) throw error;
}

// Csomag vásárlásakor (vagy kézi hozzáadáskor) a benne lévő kurzusokat is megnyitjuk.
export async function enrollBundleContents(userId: string, courseId: string, source: 'stripe' | 'manual') {
  const admin = createAdminClient();
  const { data: bundle } = await admin.from('courses').select('bundle_course_ids').eq('id', courseId).maybeSingle();
  const ids: string[] = bundle?.bundle_course_ids ?? [];
  if (!ids.length) return;
  const { error } = await admin.from('enrollments').upsert(
    ids.map((id) => ({ user_id: userId, course_id: id, source, amount_huf: 0 })),
    { onConflict: 'user_id,course_id', ignoreDuplicates: true },
  );
  if (error) throw error;
}
