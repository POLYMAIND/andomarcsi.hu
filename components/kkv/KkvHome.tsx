'use client';

import { useEffect, useRef, useState } from 'react';
import { MotionStage } from './MotionStage';
import { computeMotion, MOTION_MAX } from './motionLogic';
import { KkvMobile } from './KkvMobile';

type Pt = { x: number; y: number };

// Asztali nézet: a görgetés hajtja a 7 jelenetet. Az 1440×900-as tervezési
// színpadot a képernyőhöz méretezzük; mobilon és csökkentett mozgásnál a
// KkvMobile appszerű változata látszik (CSS dönt, lásd .kkv-desk / .kkv-mob).
export function KkvHome() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLSpanElement>(null);
  const [st, setSt] = useState<{ s: number; scale: number; end: Pt | null }>({ s: 0, scale: 1, end: null });

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      const wrap = wrapRef.current;
      const stage = stageRef.current;
      if (!wrap || !stage || wrap.offsetParent === null) return; // rejtve (mobil)
      const scale = Math.min(window.innerWidth / 1440, window.innerHeight / 900);
      const s = Math.max(0, Math.min(MOTION_MAX, -wrap.getBoundingClientRect().top / scale));
      let end: Pt | null = null;
      const el = endRef.current;
      if (el) {
        const sr = stage.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        end = { x: (r.left - sr.left + r.width / 2) / scale, y: (r.top - sr.top + r.height / 2) / scale };
      }
      setSt((prev) =>
        prev.s === s && prev.scale === scale && prev.end?.x === end?.x && prev.end?.y === end?.y ? prev : { s, scale, end: end ?? prev.end },
      );
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    document.fonts?.ready.then(on).catch(() => {});
    const t = setTimeout(on, 600);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      clearTimeout(t);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const v = computeMotion(st);
  const s = st.s;
  const bg = s >= 1100 && s < 2500 ? '#e47a52' : Number(v.flood.r) > 1400 ? '#f4efe8' : '#141216';

  return (
    <>
      <div className="kkv-desk" ref={wrapRef} style={{ position: 'relative', height: `calc(100vh + ${Math.round(MOTION_MAX * st.scale)}px)`, background: '#141216' }}>
        <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', background: bg, transition: 'background-color .3s' }}>
          <div
            ref={stageRef}
            className="kkv-stage"
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 1440,
              height: 900,
              overflow: 'hidden',
              background: '#141216',
              transform: `translate(-50%, -50%) scale(${st.scale})`,
              fontFamily: "'DM Sans', 'Helvetica Neue', Arial, sans-serif",
              color: '#ffffff',
            }}
          >
            <MotionStage v={v} endRef={endRef} />
          </div>
        </div>
      </div>
      <div className="kkv-mob">
        <KkvMobile />
      </div>
    </>
  );
}
