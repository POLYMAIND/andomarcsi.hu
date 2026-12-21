'use client';

import { useEffect, useRef } from 'react';
import { fbqTrack, gtagEvent } from '@/lib/pixel';

// Oldalon belüli Meta-esemény (pl. ViewContent, Purchase). `once` kulccsal böngészőnként egyszer küldi (pl. vásárlás).
// gaPurchase=false: a GA4 purchase-t a szerver küldi (Stripe-webhook, lib/ga.ts), itt csak a Meta-esemény megy.
export function PixelEvent({ event, params, eventId, once, gaPurchase = true }: { event: string; params?: Record<string, unknown>; eventId?: string; once?: string; gaPurchase?: boolean }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    if (once) {
      try {
        const k = `px-${once}`;
        if (localStorage.getItem(k)) return;
        localStorage.setItem(k, '1');
      } catch {}
    }
    fbqTrack(event, params, eventId);
    // A vásárlás a GA4-ben is jelenjen meg (bevétel, kulcsesemény); a tranzakcióazonosító a Stripe-munkamenet.
    if (gaPurchase && (event === 'Purchase' || event === 'Subscribe')) {
      const ids = Array.isArray(params?.content_ids) ? (params.content_ids as string[]) : [];
      gtagEvent('purchase', {
        transaction_id: eventId,
        value: params?.value,
        currency: params?.currency,
        items: ids.map((id) => ({ item_id: id, item_name: id, price: params?.value, quantity: 1 })),
      });
    }
  }, [event, params, eventId, once, gaPurchase]);
  return null;
}

// A vásárlás gomb űrlapjára teszi az InitiateCheckout eseményt (a szülő <form> beküldésekor).
export function TrackFormSubmit({ event, params }: { event: string; params?: Record<string, unknown> }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const form = ref.current?.closest('form');
    if (!form) return;
    const onSubmit = () => fbqTrack(event, params);
    form.addEventListener('submit', onSubmit);
    return () => form.removeEventListener('submit', onSubmit);
  }, [event, params]);
  return <span ref={ref} hidden />;
}
