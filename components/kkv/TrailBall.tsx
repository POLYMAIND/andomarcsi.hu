'use client';

import { useEffect, useState } from 'react';

type Anchor = { x: number; y: number; d: number };
type Ball = { l: number; t: number; w: number; h: number; d: number; idle: boolean };

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// A cím utolsó karakteréhez igazított pont: ha ponttal végződik, a labda lesz a pont, különben mellé ül.
function anchorOf(el: Element): Anchor | null {
  if (!el.getBoundingClientRect().width) return null;
  const fs = parseFloat(getComputedStyle(el).fontSize) || 24;
  const d = Math.max(22, fs * 0.42);
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let last: Text | null = null;
  while (walker.nextNode()) {
    const t = walker.currentNode as Text;
    if (t.data.trim()) last = t;
  }
  if (!last) return null;
  const txt = last.data.replace(/\s+$/, '');
  const i = txt.length - 1;
  const rg = document.createRange();
  rg.setStart(last, i);
  rg.setEnd(last, i + 1);
  const r = rg.getBoundingClientRect();
  const base = r.bottom - r.height * 0.24 + window.scrollY;
  if (txt[i] === '.') return { x: r.left + d / 2 + window.scrollX, y: r.bottom - r.height * 0.2 - d / 2 + window.scrollY, d }; // a labda lesz a pont, az előző betűtől jobbra
  return { x: r.right + d * 1.1 + window.scrollX, y: base - d / 2, d };
}

const BALLS = {
  coral: 'radial-gradient(circle at 32% 28%, #ffffff 0, #ffd9c7 9%, #f19670 34%, #e47a52 58%, #8a3518 100%)',
  lime: 'radial-gradient(circle at 32% 28%, #ffffff 0, #f4ffd0 9%, #e6ff86 34%, #dafd55 58%, #6f8f00 100%)',
};

// Görgetésre a címek végére pattogó labda.
// Főoldal (fromMotion): a motion „Kezdjük.” labdája innen indul tovább a lenti blokkokba.
// Más oldal: az első címen ül, onnan ugrál a következőkre.
export function TrailBall({ selector = '.kkv-after h2, #hirlevel h2', fromMotion = true, color = 'coral' }: { selector?: string; fromMotion?: boolean; color?: keyof typeof BALLS } = {}) {
  const [b, setB] = useState<Ball | null>(null);

  useEffect(() => {
    let raf = 0;
    const root = document.documentElement;
    const tick = () => {
      raf = 0;
      const wrap = fromMotion ? Array.from(document.querySelectorAll<HTMLElement>('.kkv-desk, .kkv-port')).find((w) => w.offsetParent !== null) : null;
      const sy = window.scrollY;
      const vh = window.innerHeight;
      if (fromMotion && !wrap) {
        root.classList.remove('kkv-trail-on');
        setB(null);
        return;
      }
      const A: Anchor[] = [];
      let release = 0; // motion nélkül a labda a lap tetejétől az első címen ül
      if (wrap) {
        release = wrap.getBoundingClientRect().bottom + sy - vh; // innen a motion színpada már nem ragad
        const endEl = wrap.querySelector('[data-kkv-end]');
        if (sy < release - 1 || !endEl) {
          root.classList.remove('kkv-trail-on');
          setB(null);
          return;
        }
        const er = endEl.getBoundingClientRect();
        A.push({ x: er.left + er.width / 2 + window.scrollX, y: er.top + er.height / 2 + sy, d: er.width });
      }
      document.querySelectorAll(selector).forEach((h) => {
        const a = anchorOf(h);
        if (a) A.push(a);
      });
      if (!A.length) return setB(null);
      if (wrap) root.classList.add('kkv-trail-on');

      // Mikor érkezik a labda az egyes címekhez; a lap alján lévőkhöz is el kell érnie (görgethető tartományon belül).
      const maxS = document.documentElement.scrollHeight - vh - 1;
      const S = A.map((a, k) => (k === 0 ? release : Math.min(a.y - 0.55 * vh, maxS)));
      for (let k = S.length - 2; k >= 1; k--) S[k] = Math.min(S[k], S[k + 1] - 80);
      for (let k = 1; k < S.length; k++) S[k] = Math.max(S[k], S[k - 1] + 1);
      let j = 0;
      for (let k = 0; k < A.length; k++) if (sy >= S[k]) j = k;
      let x: number, y: number, d: number;
      let tt = 0;
      if (j >= A.length - 1) {
        ({ x, y, d } = A[j]);
      } else {
        const s0 = S[j];
        const t = clamp((sy - s0) / Math.max(1, S[j + 1] - s0));
        tt = clamp((t - 0.45) / 0.55);
        const a = A[j];
        const n = A[j + 1];
        const H = 120 + Math.min(220, Math.abs(n.x - a.x) * 0.25);
        x = a.x + (n.x - a.x) * ease(tt);
        y = a.y + (n.y - a.y) * tt - H * 4 * tt * (1 - tt);
        d = a.d + (n.d - a.d) * tt;
      }
      const sq = tt > 0 && tt < 1 ? Math.max(0, 1 - Math.min(tt, 1 - tt) / 0.08) : 0;
      const w = d * (1 + 0.3 * sq);
      const h = d * (1 - 0.3 * sq);
      setB({ l: x - window.scrollX - w / 2, t: y - sy + d / 2 - h, w, h, d, idle: tt === 0 });
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      if (raf) cancelAnimationFrame(raf);
      root.classList.remove('kkv-trail-on');
    };
  }, [selector, fromMotion]);

  if (!b) return null;
  return (
    <div
      aria-hidden="true"
      style={{ position: 'fixed', left: b.l, top: b.t, width: b.w, height: b.h, zIndex: 35, pointerEvents: 'none', ['--amp' as string]: `${-b.d * 1.3}px` }}
    >
      <div
        className={b.idle ? 'kkv-trail-idle' : undefined}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          background: BALLS[color],
          boxShadow: '0 8px 16px rgba(20,18,22,.25)',
        }}
      />
    </div>
  );
}
