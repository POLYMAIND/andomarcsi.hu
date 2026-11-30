// @ts-nocheck
// Automatikusan átültetve a „KKV – A pont, motion” prototípus logikájából: görgetés (s, tervezési px) → jelenetértékek.
export const MOTION_MAX = 9400;

export function computeMotion(st: { s?: number; end?: { x: number; y: number } | null }) {
    const s = st.s || 0;
    const MAX = 9400;
    const glossy = true;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const up = (a, b) => clamp((s - a) / (b - a), 0, 1);
    const band = (a, b, c, d) => up(a, b) * (1 - up(c, d));
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const lerp = (a, b, t) => a + (b - a) * t;

    // pixelhullám
    const tu = clamp((s - 4600) / 1000, 0, 1);

    const D = (x, y, w, h, r, fill, gloss, bw, glow, gs) => ({ x, y, w, h, r, fill, gloss, bw, glow, gs });
    const end = st.end || { x: 1150, y: 378 };
    // pattogás: parabola-ívek pontról pontra, földet éréskor lapulás
    const hop = (pts, u, H) => {
      const n = pts.length - 1, f0 = clamp(u, 0, 0.99999) * n, j = Math.floor(f0), f = f0 - j;
      const a = pts[j], b = pts[j + 1];
      const h = (H + Math.abs(a.y - b.y) * 0.5) * 4 * f * (1 - f);
      return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) - h, sq: Math.max(0, 1 - Math.min(f, 1 - f) / 0.12) };
    };
    const ball = (x, y, d, sq) => { const w = d * (1 + 0.3 * sq), h = d * (1 - 0.3 * sq); return D(x, y + (d - h) / 2, w, h, h / 2, 1, 1, 0, 60, 4); };
    const WP = [100, 348, 596, 844, 1092, 1340].map((x) => ({ x, y: 640 }));
    const CARDS = [
      ['AJÁNLAT', 'Árajánlat új ügyfélnek', 230, 520, -14, 0, 0],
      ['E-MAIL', 'Válasz egy reklamációra', 520, 370, 9, 1, 0],
      ['RIPORT', 'Heti értékesítési riport', 770, 640, -6, 1, 1],
      ['JEGYZET', 'Meeting-összefoglaló', 1010, 390, 17, 2, 0],
      ['PÁLYÁZAT', 'Pályázati szöveg, 2. kör', 1240, 600, -11, 3, 0],
      ['HR', 'Álláshirdetés: ügyfélszolgálat', 420, 700, 7, 0, 1],
      ['SZERZŐDÉS', 'Szerződés röviden', 900, 480, -19, 2, 1],
      ['LINKEDIN', 'Céges poszt a hírről', 1160, 720, 12, 3, 1]
    ];
    const ORDER = [4, 7, 3, 6, 2, 1, 5, 0];
    const CP = [{ x: 1340, y: 640 }].concat(ORDER.map((i) => ({ x: CARDS[i][2], y: CARDS[i][3] - 111 }))).concat([{ x: 1290, y: 750 }]);
    const P = {
      dot: D(1150, 606, 40, 40, 20, 1, 0, 0, 30, 4),
      line: D(720, 450, 1440, 4, 2, 1, 0, 0, 24, 2),
      flood: D(720, 450, 1440, 900, 0, 1, 0, 0, 0, 0),
      sC: D(720, 450, 150, 150, 75, 1, 1, 0, 70, 6),
      sL: ball(100, 640, 150, 0),
      sR: ball(1340, 640, 150, 0),
      t0: ball(1340, 640, 84, 0),
      t1: ball(1290, 750, 84, 0),
      chat: D(968, 460, 480, 200, 22, 1, 0, 0, 0, 0),
      ring: D(1150, 606, 40, 40, 20, 1, 1, 0, 30, 4),
      end: D(end.x, end.y, 60, 60, 30, 1, 1, 0, 50, 4)
    };
    const KF = [[0, 'dot'], [200, 'dot'], [650, 'line'], [1100, 'flood'], [2400, 'flood'], [3000, 'sC'], [3200, 'sL'], [4100, 'sR'], [4300, 'sR'], [4600, 't0'], [5600, 't1'], [5900, 'chat'], [6900, 'chat'], [7400, 'ring'], [8000, 'ring'], [8600, 'end']];
    let pose = P.end;
    let rest = s >= 8600;
    for (let i = 0; i < KF.length - 1; i++) {
      const a = KF[i], b = KF[i + 1];
      if (s >= a[0] && s < b[0]) {
        rest = a[1] === b[1];
        if (a[1] === 't0' && b[1] === 't1') {
          const h = hop(CP, tu, 90); pose = ball(h.x, h.y, 84, h.sq);
        } else if (a[1] === 'sL' && b[1] === 'sR') {
          const h = hop(WP, (s - 3200) / 900, 280); pose = ball(h.x, h.y, 150, h.sq);
        } else {
          const e = ease((s - a[0]) / (b[0] - a[0]));
          const A = P[a[1]], B = P[b[1]];
          pose = {};
          for (const key in A) pose[key] = lerp(A[key], B[key], e);
        }
        break;
      }
    }
    const g = glossy ? pose.gloss : 0;
    const p = {
      l: (pose.x - pose.w / 2).toFixed(1), t: (pose.y - pose.h / 2).toFixed(1),
      w: pose.w.toFixed(1), h: pose.h.toFixed(1), r: pose.r.toFixed(1),
      fill: pose.fill.toFixed(3), gloss: g.toFixed(3), bw: pose.bw.toFixed(2),
      glow: (glossy ? pose.glow : pose.glow * 0.3).toFixed(1), gs: pose.gs.toFixed(1),
      cls: (rest || s < 120) && pose.w < 200 && Math.abs(pose.w - pose.h) < 2 ? 'mo-bounce' : '',
      typing: band(5850, 5950, 6050, 6120).toFixed(3),
      chatOp: band(6080, 6120, 6880, 6920).toFixed(3)
    };

    // 03 · törlés a gömbbel
    const wx = s < 3200 ? 0 : (s >= 4100 ? 1440 : clamp(pose.x, 0, 1440));
    const d2 = s - 2800;
    const rows = { a: (-d2 * 0.45 - 100).toFixed(1), b: (d2 * 0.45 - 1500).toFixed(1), c: (-d2 * 0.35 - 700).toFixed(1) };

    // Marcsi útja
    const MD = (x, y, w, h, r) => ({ x, y, w, h, r });
    const MP = { hero: MD(1010, 450, 340, 360, 0), s1: MD(1200, 470, 440, 460, 0), card: MD(720, 415, 360, 450, 28), av: MD(180, 740, 100, 110, 0), me: MD(1010, 450, 340, 360, 0), fin: MD(1190, 632, 260, 324, 28) };
    const MK = [[0, 'hero'], [200, 'hero'], [1100, 's1'], [2400, 's1'], [3000, 'card'], [4300, 'card'], [4600, 'av'], [7000, 'av'], [7400, 'me'], [8050, 'me'], [8600, 'fin']];
    let mp = MP.fin;
    for (let i = 0; i < MK.length - 1; i++) {
      const a = MK[i], b = MK[i + 1];
      if (s >= a[0] && s < b[0]) {
        const e = ease((s - a[0]) / (b[0] - a[0])), A = MP[a[1]], B = MP[b[1]];
        mp = {}; for (const key in A) mp[key] = lerp(A[key], B[key], e);
        break;
      }
    }
    const wB = s < 3000 ? up(2500, 2900) : 0;
    const wC = s >= 4100 ? 1 - up(4300, 4600) : 0;
    const wD = up(8100, 8500);
    const wA = clamp(1 - wB - wC - wD, 0, 1);
    const m = {
      card: 0,
      l: (mp.x - mp.w / 2).toFixed(1), t: (mp.y - mp.h / 2).toFixed(1), w: mp.w.toFixed(1), h: mp.h.toFixed(1), r: mp.r.toFixed(1),
      op: s >= 3010 && s < 4140 ? 0 : 1,
      a: clamp(1 - wB - wC - wD, 0, 1).toFixed(3), b: wB.toFixed(3), c: wC.toFixed(3), d: wD.toFixed(3)
    };

    // 04 · kártyák: ahová a gömb leér, az a helyére pattan
    const GX = [294, 578, 862, 1146], GY = [420, 594];
    const cards = CARDS.map((c, i) => {
      const k = ORDER.indexOf(i);
      const tt = ease(clamp((tu * 9 - (k + 1)) / 0.7, 0, 1));
      const drift = (1 - tt) * 10 * Math.sin(s * 0.004 + i * 1.7);
      const x = lerp(c[2], GX[c[5]], tt), y = lerp(c[3] + drift, GY[c[6]], tt);
      return {
        kind: c[0], title: c[1],
        l: (x - 130).toFixed(1), tp: (y - 75).toFixed(1),
        rot: (c[4] * (1 - tt) + drift * 0.3).toFixed(2), sc: (0.9 + 0.1 * tt).toFixed(3),
        sh: (30 - 22 * tt).toFixed(1), sb: (60 - 40 * tt).toFixed(1),
        draft: (1 - tt).toFixed(3), done: tt.toFixed(3),
        w1: 88 - (i % 3) * 12, w2: 54 + (i % 4) * 8, lc: tt > 0.5 ? '#f6c3ad' : '#e2dfda'
      };
    });

    // 05 · narancs áradás a gömbből
    const fr = 1900 * ease(up(7050, 7450)) * (1 - ease(up(8050, 8500)));
    const flood = { r: fr.toFixed(1), x: pose.x.toFixed(1), y: pose.y.toFixed(1), op: fr > 0.5 ? 1 : 0 };

    const s1on = up(950, 1000) * (1 - up(2380, 2560));
    const o = {
      s0: (1 - up(120, 420)).toFixed(3),
      s1: s1on.toFixed(3),
      s1sub: up(1300, 1450).toFixed(3),
      s2: band(2850, 3050, 4250, 4400).toFixed(3),
      s3: band(4350, 4600, 5650, 5850).toFixed(3),
      s3cap: up(5500, 5650).toFixed(3),
      s3av: band(4600, 4750, 5700, 5800).toFixed(3),
      s2card: s >= 3000 && s < 4150 ? 1 : 0,
      s4: band(7350, 7550, 8000, 8150).toFixed(3),
      chat: band(5750, 5900, 6950, 7100).toFixed(3),
      chips: (up(6750, 6820) * (1 - up(6950, 7000))).toFixed(3),
      s5: up(8350, 8650).toFixed(3),
      s5pe: s > 8500 ? 'auto' : 'none',
      hud: (1 - up(8300, 8550)).toFixed(3)
    };
    const fps = clamp(s / MAX, 0, 1) * 15;
    const ss = Math.floor(fps), ff = Math.floor((fps - ss) * 24);
    const tc = '00:00:' + String(ss).padStart(2, '0') + ':' + String(ff).padStart(2, '0');
    const ticks = [];
    for (let i = 0; i <= 60; i++) ticks.push({ l: i * 20, h: i % 5 === 0 ? 12 : 6 });
    const marker = (clamp(s / MAX, 0, 1) * 1200).toFixed(1);
    const pct = Math.round(up(0, 600) * 100);
    const s1 = { a: (lerp(1440, 120, ease(up(950, 1350))) - Math.max(0, s - 1350) * 0.06).toFixed(1), b: (lerp(-1300, 120, ease(up(1050, 1450))) + Math.max(0, s - 1450) * 0.06).toFixed(1) };

    const navC = (fr > 1400 && s < 8300) || (s > 900 && s < 2450) ? '#141216' : '#ffffff';
    const scene = s < 1000 ? '01 / 07 · A PONT' : s < 2700 ? '02 / 07 · A SZÍN' : s < 4350 ? '03 / 07 · A FORDULAT' : s < 5850 ? '04 / 07 · RENDRAKÁS' : s < 7200 ? '05 / 07 · A GYAKORLAT' : s < 8300 ? '06 / 07 · MARCSI' : '07 / 07 · KEZDJÜK';

    return {
      p, o, s1, rows, wipe: { x: wx.toFixed(1), r: (1440 - wx).toFixed(1) },
      chatText: (() => { const T = 'Kedves [Ügyfél]! Köszönöm a megkeresést. Az irodafestést 3 munkanap alatt vállalom, az anyagköltséggel együtt [ÖSSZEG] Ft + áfa áron. Az ajánlat 30 napig érvényes – ha megfelel, akár jövő héten kezdhetünk.'; return T.slice(0, Math.round(up(6120, 6750) * T.length)); })(),
      cards, m, flood, navC, scene, tc, ticks, marker, pct,
      prog: (clamp(s / MAX, 0, 1) * 100).toFixed(2),
      endAnchorOp: st.end ? 0 : 1
    };
}
