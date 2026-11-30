'use client';

import { useEffect, useRef, useState, type ComponentType, type Ref } from 'react';
import { MotionStage } from './MotionStage';
import { MotionStageAllo } from './MotionStageAllo';
import { computeMotion, MOTION_MAX } from './motionLogic';
import { computeMotionAllo, MOTION_MAX_ALLO } from './motionLogicAllo';
import { KkvMobile } from './KkvMobile';

type Pt = { x: number; y: number };
type StageProps = { v: any; endRef: Ref<HTMLSpanElement> }; // eslint-disable-line @typescript-eslint/no-explicit-any

// Görgetés hajtotta motion: a W×H tervezési színpadot a képernyőhöz méretezzük (contain),
// a görgetés (tervezési px-ben) adja a jelenetet. Rejtett példány (CSS) nem számol.
function MotionScroller({ className, W, H, MAX, compute, Stage }: {
  className: string; W: number; H: number; MAX: number;
  compute: (st: { s: number; end: Pt | null }) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
  Stage: ComponentType<StageProps>;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLSpanElement>(null);
  const [st, setSt] = useState<{ s: number; scale: number; vh: number; end: Pt | null }>({ s: 0, scale: 1, vh: H, end: null });

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      const wrap = wrapRef.current;
      const stage = stageRef.current;
      if (!wrap || !stage || wrap.offsetParent === null) return; // ez a példány most rejtve van
      const vh = window.innerHeight;
      const scale = Math.min(window.innerWidth / W, vh / H);
      const s = Math.max(0, Math.min(MAX, -wrap.getBoundingClientRect().top / scale));
      let end: Pt | null = null;
      const el = endRef.current;
      if (el) {
        const sr = stage.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        end = { x: (r.left - sr.left + r.width / 2) / scale, y: (r.top - sr.top + r.height / 2) / scale };
      }
      setSt((prev) =>
        prev.s === s && prev.scale === scale && prev.vh === vh && prev.end?.x === end?.x && prev.end?.y === end?.y
          ? prev
          : { s, scale, vh, end: end ?? prev.end },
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
  }, [W, H, MAX]);

  const v = compute(st);
  const s = st.s;
  const bg = s >= 1100 && s < 2500 ? '#e47a52' : Number(v.flood.r) > (W < 600 ? 700 : 1400) ? '#f4efe8' : '#141216';

  return (
    <div className={className} ref={wrapRef} style={{ position: 'relative', height: st.vh + Math.round(MAX * st.scale), background: '#141216' }}>
      <div style={{ position: 'sticky', top: 0, height: st.vh, overflow: 'hidden', background: bg, transition: 'background-color .3s' }}>
        <div
          ref={stageRef}
          className="kkv-stage"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: W,
            height: H,
            overflow: 'hidden',
            background: '#141216',
            transform: `translate(-50%, -50%) scale(${st.scale})`,
            fontFamily: "'DM Sans', 'Helvetica Neue', Arial, sans-serif",
            color: '#ffffff',
          }}
        >
          <Stage v={v} endRef={endRef} />
        </div>
      </div>
    </div>
  );
}

// Fekvő képernyőn a széles motion, álló képernyőn (telefon) az álló motion,
// csökkentett mozgásnál a nyugodt, egymás alá rendezett nézet (CSS dönt).
export function KkvHome() {
  return (
    <>
      <MotionScroller className="kkv-desk" W={1440} H={900} MAX={MOTION_MAX} compute={computeMotion} Stage={MotionStage} />
      <MotionScroller className="kkv-port" W={390} H={844} MAX={MOTION_MAX_ALLO} compute={computeMotionAllo} Stage={MotionStageAllo} />
      <div className="kkv-mob">
        <KkvMobile />
      </div>
    </>
  );
}
