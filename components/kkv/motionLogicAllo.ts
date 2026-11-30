// @ts-nocheck
// Automatikusan átültetve a „KKV – A pont, motion” prototípus logikájából: görgetés (s, tervezési px) → jelenetértékek.
export const MOTION_MAX_ALLO = 9400;

export function computeMotionAllo(st: { s?: number; end?: { x: number; y: number } | null }) {
    const s = st.s || 0;
    const MAX = 9400, W = 390;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const up = (a, b) => clamp((s - a) / (b - a), 0, 1);
    const band = (a, b, c, d) => up(a, b) * (1 - up(c, d));
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const lerp = (a, b, t) => a + (b - a) * t;
    const tu = clamp((s - 4600) / 1000, 0, 1);

    const D = (x, y, w, h, r, fill, gloss, bw, glow, gs) => ({ x, y, w, h, r, fill, gloss, bw, glow, gs });
    const end = st.end || { x: 345, y: 200 };
    // ky: függőleges sűrítés alacsony (böngészősávos) képernyőn; kc: kártyaméret-szorzó
    const ky = st.ky || 1;
    const kc = Math.max(0.86, Math.min(1, ky * 1.08));
    const chatH = ky < 0.95 ? Math.max(150, 186 * ky) : 186;
    const chips = 196 + chatH + 14;
    const hop = (pts, u, H) => {
      const n = pts.length - 1, f0 = clamp(u, 0, 0.99999) * n, j = Math.floor(f0), f = f0 - j;
      const a = pts[j], b = pts[j + 1];
      const h = (H + Math.abs(a.y - b.y) * 0.5) * 4 * f * (1 - f);
      return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) - h, sq: Math.max(0, 1 - Math.min(f, 1 - f) / 0.12) };
    };
    const ball = (x, y, d, sq) => { const w = d * (1 + 0.3 * sq), h = d * (1 - 0.3 * sq); return D(x, y + (d - h) / 2, w, h, h / 2, 1, 1, 0, 40, 3); };
    const WP = [40, 117.5, 195, 272.5, 350].map((x) => ({ x, y: 640 }));
    const CARDS = [
      ['AJÁNLAT', 'Árajánlat új ügyfélnek', 92, 300, -12, 0, 0],
      ['E-MAIL', 'Válasz egy reklamációra', 292, 262, 9, 1, 0],
      ['RIPORT', 'Heti értékesítési riport', 150, 450, 7, 0, 1],
      ['JEGYZET', 'Meeting-összefoglaló', 300, 410, -15, 1, 1],
      ['HR', 'Álláshirdetés', 100, 570, 10, 0, 2],
      ['LINKEDIN', 'Céges poszt a hírről', 282, 556, -8, 1, 2]
    ];
    const ORDER = [5, 4, 3, 2, 1, 0];
    const CP = [{ x: 350, y: 640 }].concat(ORDER.map((i) => ({ x: CARDS[i][2], y: CARDS[i][3] - (48 * kc + 24) / ky }))).concat([{ x: 340, y: 700 }]);
    const P = {
      dot: D(272, 566, 26, 26, 13, 1, 0, 0, 22, 3),
      line: D(195, 422, 390, 3, 1.5, 1, 0, 0, 16, 2),
      flood: D(195, 422, 390, 844, 0, 1, 0, 0, 0, 0),
      sC: D(195, 422, 90, 90, 45, 1, 1, 0, 50, 4),
      sL: ball(40, 640, 70, 0),
      sR: ball(350, 640, 70, 0),
      t0: ball(350, 640, 48, 0),
      t1: ball(340, 700, 48, 0),
      chat: D(195, (222 * ky + 196 + chatH / 2) / ky, 318, chatH, 20, 1, 0, 0, 0, 0),
      ring: D(258, 566, 22, 22, 11, 1, 1, 0, 24, 3),
      end: D(end.x, end.y / ky, 24, 24, 12, 1, 1, 0, 30, 3)
    };
    const KF = [[0, 'dot'], [200, 'dot'], [650, 'line'], [1100, 'flood'], [2400, 'flood'], [3000, 'sC'], [3200, 'sL'], [4100, 'sR'], [4300, 'sR'], [4600, 't0'], [5600, 't1'], [5900, 'chat'], [6900, 'chat'], [7400, 'ring'], [8000, 'ring'], [8600, 'end']];
    let pose = P.end;
    let rest = s >= 8600;
    for (let i = 0; i < KF.length - 1; i++) {
      const a = KF[i], b = KF[i + 1];
      if (s >= a[0] && s < b[0]) {
        rest = a[1] === b[1];
        if (a[1] === 't0' && b[1] === 't1') {
          const h = hop(CP, tu, 60); pose = ball(h.x, h.y, 48, h.sq);
        } else if (a[1] === 'sL' && b[1] === 'sR') {
          const h = hop(WP, (s - 3200) / 900, 170); pose = ball(h.x, h.y, 70, h.sq);
        } else {
          const e = ease((s - a[0]) / (b[0] - a[0]));
          const A = P[a[1]], B = P[b[1]];
          pose = {};
          for (const key in A) pose[key] = lerp(A[key], B[key], e);
        }
        break;
      }
    }
    pose = { ...pose, y: pose.y * ky };
    const p = {
      l: (pose.x - pose.w / 2).toFixed(1), t: (pose.y - pose.h / 2).toFixed(1),
      w: pose.w.toFixed(1), h: pose.h.toFixed(1), r: pose.r.toFixed(1),
      fill: pose.fill.toFixed(3), gloss: pose.gloss.toFixed(3), bw: pose.bw.toFixed(2),
      glow: pose.glow.toFixed(1), gs: pose.gs.toFixed(1),
      cls: (rest || s < 120) && pose.w < 120 && Math.abs(pose.w - pose.h) < 2 ? 'mo-bounce' : '',
      typing: band(5850, 5950, 6050, 6120).toFixed(3),
      chatOp: band(6080, 6120, 6880, 6920).toFixed(3)
    };

    const wx = s < 3200 ? 0 : (s >= 4100 ? W : clamp(pose.x, 0, W));
    const d2 = s - 2800;
    const rows = { a: (-d2 * 0.3 - 60).toFixed(1), b: (d2 * 0.3 - 700).toFixed(1), c: (-d2 * 0.25 - 300).toFixed(1) };

    const MD = (x, y, w, h) => ({ x, y, w, h });
    const MP = { hero: MD(195, 448, 250, 270), s1: MD(282, 528, 200, 220), card: MD(195, 400, 240, 300), av: MD(48, 720, 56, 70), cav: MD(344, 172, 50, 62), me: MD(195, 470, 220, 240), fin: MD(195, (128 * ky + 374 + 100 * ky) / ky, 170, 200) };
    const MK = [[0, 'hero'], [200, 'hero'], [1100, 's1'], [2400, 's1'], [3000, 'card'], [4300, 'card'], [4600, 'av'], [5700, 'av'], [5950, 'cav'], [7000, 'cav'], [7400, 'me'], [8050, 'me'], [8600, 'fin']];
    let mp = MP.fin;
    for (let i = 0; i < MK.length - 1; i++) {
      const a = MK[i], b = MK[i + 1];
      if (s >= a[0] && s < b[0]) {
        const e = ease((s - a[0]) / (b[0] - a[0])), A = MP[a[1]], B = MP[b[1]];
        mp = {}; for (const key in A) mp[key] = lerp(A[key], B[key], e);
        break;
      }
    }
    mp = { x: mp.x, y: mp.y * ky, w: mp.w * ky, h: mp.h * ky };
    const wB = s < 3000 ? up(2500, 2900) : 0;
    const m = {
      l: (mp.x - mp.w / 2).toFixed(1), t: (mp.y - mp.h / 2).toFixed(1), w: mp.w.toFixed(1), h: mp.h.toFixed(1),
      op: s >= 3010 && s < 4140 ? 0 : 1, a: (1 - wB).toFixed(3), b: wB.toFixed(3)
    };

    const GX = [105, 285], GY = [300, 416, 532];
    const cards = CARDS.map((c, i) => {
      const k = ORDER.indexOf(i);
      const tt = ease(clamp((tu * 7 - (k + 1)) / 0.7, 0, 1));
      const drift = (1 - tt) * 6 * Math.sin(s * 0.004 + i * 1.7);
      const x = lerp(c[2], GX[c[5]], tt), y = lerp(c[3] + drift, GY[c[6]], tt);
      return {
        kind: c[0], title: c[1], l: (x - 80).toFixed(1), tp: (y * ky - 48).toFixed(1),
        rot: (c[4] * (1 - tt) + drift * 0.3).toFixed(2), sc: ((0.9 + 0.1 * tt) * kc).toFixed(3),
        sh: (22 - 14 * tt).toFixed(1), sb: (40 - 24 * tt).toFixed(1),
        draft: (1 - tt).toFixed(3), done: tt.toFixed(3), w1: 88 - (i % 3) * 12, w2: 54 + (i % 4) * 8, lc: tt > 0.5 ? '#f6c3ad' : '#e2dfda'
      };
    });

    const fr = 1000 * ease(up(7050, 7450)) * (1 - ease(up(8050, 8500)));
    const flood = { r: fr.toFixed(1), x: pose.x.toFixed(1), y: pose.y.toFixed(1), op: fr > 0.5 ? 1 : 0 };
    const o = {
      s0: (1 - up(120, 420)).toFixed(3),
      s1: (up(950, 1000) * (1 - up(2380, 2560))).toFixed(3),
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
    // alacsony képernyőn a chat alatt elrejtjük a vonalzót, hogy ne fedje az üzenetmezőt
    if (ky < 0.95) o.hud = (Number(o.hud) * (1 - Number(o.chat))).toFixed(3);
    const ticks = [];
    for (let i = 0; i <= 35; i++) ticks.push({ l: i * 10, h: i % 5 === 0 ? 8 : 4 });
    const s1 = { a: (lerp(W, 18, ease(up(950, 1350))) - Math.max(0, s - 1350) * 0.02).toFixed(1), b: (lerp(-420, 18, ease(up(1050, 1450))) + Math.max(0, s - 1450) * 0.02).toFixed(1) };
    const navC = (fr > 700 && s < 8300) || (s > 900 && s < 2450) ? '#141216' : '#ffffff';
    const scene = s < 1000 ? '01 / 07 · A PONT' : s < 2700 ? '02 / 07 · A SZÍN' : s < 4350 ? '03 / 07 · A FORDULAT' : s < 5850 ? '04 / 07 · RENDRAKÁS' : s < 7200 ? '05 / 07 · A GYAKORLAT' : s < 8300 ? '06 / 07 · MARCSI' : '07 / 07 · KEZDJÜK';
    const T = 'Kedves [Ügyfél]! Köszönöm a megkeresést. Az irodafestést 3 munkanap alatt vállalom, az anyagköltséggel együtt [ÖSSZEG] Ft + áfa áron. Az ajánlat 30 napig érvényes – ha megfelel, akár jövő héten kezdhetünk.';
    return {
      ky, chatCard: { h: chips + 30 + 14 + 46 + 16, chips },
      p, o, s1, rows, wipe: { x: wx.toFixed(1), r: (W - wx).toFixed(1) },
      chatText: T.slice(0, Math.round(up(6120, 6750) * T.length)),
      cards, m, flood, navC, scene, ticks,
      marker: (clamp(s / MAX, 0, 1) * 350).toFixed(1),
      pct: Math.round(up(0, 600) * 100),
      prog: (clamp(s / MAX, 0, 1) * 100).toFixed(2),
      endAnchorOp: st.end ? 0 : 1
    };
}
