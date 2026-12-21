// ms_world.js — Can You Sign Your Name BACKWARDS First Try? (22 Dec 2026). A steamed-up window on a snowy night, seen
// from the yard (he is inside, behind the glass) and through his own eyes (the yard is behind the glass). New here:
// - the window as a plane with two sides: `msCamF` (from the yard) and `msCamB` (his eyes), both square to the glass, so
//   what is written on it keeps its shape; `msKeys` moves either one;
// - `msFlush` (light what has been drawn so far and start a clean shape map: what is behind the glass gets its own light),
//   then `msGlass` (FOG: the picture behind, blurred and whitened, with the written lines, wiped patches and finger marks
//   cut out of it; the ink over it, drips, beads of water), then whatever stands in front of the glass;
// - `MS_SIG` ("Ray", one signature as splines: the same path small, huge, mirrored, by a toe), `msAt`, `msInk` (what has
//   been written up to u), `MS_MESS` (the same name by a hand that can't write);
// - `msArm` (a pointing hand aimed from a shoulder at a point on the glass) and `msHero` (him behind the window; each eye
//   can follow its own hand), the room and the yard (painted once), the window frame, the sill, curtains.
// World frame (cm): the glass is z = 0; X to his right, Y up (the sill is Y = 0), Z toward him (inside is +Z).
// From the yard +X is on the LEFT of the picture; through his eyes it is on the right.
'use strict';

const MS = { x0: -56, x1: 56, y1: 120, sc: 1.5, heroZ: 34, RU: 0.28, gap: 3.0, unit: 25, base: 66 };
const MSC = {
  R: '#5FE8FF', L: '#FF7F0E', ink: '#FFF6E4', bad: '#FF4A5E', gold: '#FFD447', ok: '#4DFFB4',
  frame: '#F3EEE6', frameSh: '#C9BFB4', wood: '#B8713C', woodSh: '#7E4522', snow: '#F6FAFF', snowSh: '#B9CDF3',
};

// ---------------------------------------------------------------- the signature: "Ray" (x 0..1.06, y -0.2..0.57)
function msSpline(P, n = 9) {                          // Catmull-Rom through the points
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
    }
  }
  out.push(P[P.length - 1].slice());
  return out;
}
const MS_PARTS = [
  // R: down the stem, back up, round the bowl, out along the leg
  [[0.06, 0.55], [0.055, 0.36], [0.045, 0.16], [0.03, -0.01]],
  [[0.03, -0.01], [0.05, 0.22], [0.075, 0.45], [0.13, 0.555], [0.24, 0.575], [0.325, 0.485], [0.3, 0.355], [0.19, 0.28], [0.085, 0.27]],
  [[0.085, 0.27], [0.19, 0.18], [0.28, 0.06], [0.37, -0.015]],
  null,                                                 // the pen lifts
  // a, then y with its tail
  [[0.61, 0.255], [0.535, 0.305], [0.45, 0.255], [0.415, 0.135], [0.45, 0.025], [0.525, 0.015], [0.59, 0.1], [0.615, 0.26]],
  [[0.615, 0.26], [0.605, 0.11], [0.635, 0.015], [0.69, 0.045], [0.735, 0.16], [0.75, 0.295]],
  [[0.75, 0.295], [0.75, 0.14], [0.79, 0.045], [0.86, 0.06], [0.915, 0.165], [0.935, 0.3]],
  [[0.935, 0.3], [0.93, 0.08], [0.9, -0.1], [0.82, -0.2], [0.735, -0.18], [0.735, -0.1], [0.84, -0.03], [1.06, 0.06]],
];
// the path as points [x, y, down (1 on the glass, 0 in the air)] with its length
function msPath(parts, wob = null) {
  const P = [];
  let lift = false;
  for (const q of parts) {
    if (!q) { lift = true; continue; }
    const S = msSpline(q);
    if (lift && P.length) { const a = P[P.length - 1], b = S[0]; for (let i = 1; i < 6; i++) P.push([lerp(a[0], b[0], i / 6), lerp(a[1], b[1], i / 6) + 0.07 * Math.sin(Math.PI * i / 6), 0]); }
    S.forEach((p, i) => { if (P.length && i === 0 && !lift) return; P.push([p[0], p[1], lift && i === 0 ? 0 : 1]); });
    lift = false;
  }
  if (wob) P.forEach((p, i) => { const w = wob(p, i, P.length); p[0] = w[0]; p[1] = w[1]; });
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, L, len: L[L.length - 1] };
}
const MS_SIG = msPath(MS_PARTS);
// a hand that can't write: the same letters, shaking, sagging, running into each other
const MS_MESS = msPath(MS_PARTS, (p, i, n) => {
  const u = i / n;
  return [p[0] * 0.98 + 0.030 * vnoise(i * 0.62, 3) + 0.016 * vnoise(i * 1.9, 8) + 0.05 * Math.sin(p[1] * 9 + 1), p[1] * (1 - 0.18 * u) - 0.10 * u + 0.034 * vnoise(i * 0.55, 21) + 0.018 * vnoise(i * 2.1, 5) + 0.06 * Math.sin(p[0] * 7)];
});
// a toe: big, slow, a little shaky, still the same name
const MS_TOE = msPath(MS_PARTS, (p, i) => [p[0] + 0.016 * vnoise(i * 0.17, 13), p[1] + 0.018 * vnoise(i * 0.16, 31)]);
const MS_NOSE = msPath(MS_PARTS, (p, i) => [p[0] * 1.68 + 0.030 * vnoise(i * 0.17, 17), p[1] * 0.92 + 0.026 * vnoise(i * 0.16, 29)]);
function msAt(S, u) {
  const s = clamp(u) * S.len; let i = 1; while (i < S.L.length - 1 && S.L[i] < s) i++;
  const f = clamp((s - S.L[i - 1]) / Math.max(1e-6, S.L[i] - S.L[i - 1])), a = S.P[i - 1], b = S.P[i];
  return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), down: b[2], n: i };
}
// where a stroke's fingertip is, in the world. K: {S: the path, x0, y0, s: cm per unit, dir: 1 | -1 (mirrored)}
function msTip(K, u, z = 0) { const q = msAt(K.S || MS_SIG, u); return [K.x0 + K.dir * q.x * K.s, K.y0 + q.y * K.s, (q.down ? 0 : 3.2) + z]; }
// how far a stroke has got at tt: nearly even, a touch of ease at both ends
function msU(tt, a, b) { const x = clamp((tt - a) / (b - a)); return lerp(x, E.inOutSine(x), 0.45); }
const msRight = (o = {}) => Object.assign({ S: MS_SIG, x0: MS.gap, y0: MS.base, s: MS.unit, dir: 1 }, o);
const msLeft = (o = {}) => Object.assign({ S: MS_SIG, x0: -MS.gap, y0: MS.base, s: MS.unit, dir: -1 }, o);

// ---------------------------------------------------------------- the two cameras: square to the glass. k = px per cm on it
function msCamF(x, y, D, k, o = {}) { return Object.assign(fpCam([x, y, -D], [x, y, 0], k * D, o), { side: 'F', gk: k }); }
function msCamB(x, y, D, k, o = {}) { return Object.assign(fpCam([x, y, D], [x, y, 0], k * D, o), { side: 'B', gk: k }); }
// keys: [[t, x, y, D, k, roll], ...]
function msKeys(which, t, keys, ease = E.inOutSine) {
  let q = keys[0];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1], b = keys[i];
    if (t >= b[0]) { q = b; continue; }
    if (t > a[0]) { const u = ease(inv(a[0], b[0], t)); q = a.map((v, j) => lerp(v === undefined ? 0 : v, b[j] === undefined ? 0 : b[j], u)); }
    break;
  }
  return (which === 'F' ? msCamF : msCamB)(q[1], q[2], q[3], q[4], { roll: q[5] || 0 });
}
const msXY = (V, p) => { const q = fpP(V, p); return [q[0], q[1]]; };

// ---------------------------------------------------------------- light what is there, then carry on with a clean map
function msFlush(L = {}) {
  if (!CINE) return;
  LS.light(mainC, idC, glowC, Object.assign({}, LIGHT, L), { plate: !LK.plate, blur: 0, pool: lookPoolOf(LK.hero), halo: null, time: LK.t });
  lookRawBack(); lookClearIds(ictx); idBreak(); LK.plate = true;
}
function msRaw(fn) { ID_RAW++; try { fn(); } finally { ID_RAW--; } }

// ---------------------------------------------------------------- the glass
const msFogC = mkCanvas(W / 2, H / 2), msFx = msFogC.getContext('2d', CP_CTX2D);
const msSmC = mkCanvas(W / 12, H / 12), msSmx = msSmC.getContext('2d', CP_CTX2D);
let MS_BEADS = null, MS_MOTTLE = null;
function msInitGlass() {
  const r = mulberry32(71);
  MS_BEADS = [...Array(230)].map(() => ({ x: lerp(MS.x0, MS.x1, r()), y: MS.y1 * Math.pow(r(), 0.8), r: 0.16 + 0.34 * r() * r(), a: 0.35 + 0.5 * r() }));
  // cloudy patches in the fog, in glass space (8 px per cm)
  MS_MOTTLE = mkCanvas(224, 240); const c = MS_MOTTLE.getContext('2d');
  for (let i = 0; i < 90; i++) { const x = r() * 224, y = r() * 240, q = 14 + 40 * r(); const g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(0,0,0,${0.05 + 0.13 * r()})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 224, 240); }
}
// the ink of one stroke, up to u. K as in msTip; o: {col, a, w (cm), glow, from}
function msInkPts(V, K, u, from = 0) {
  const S = K.S || MS_SIG, e = msAt(S, u), runs = [];
  let cur = null;
  for (let i = 0; i < e.n; i++) {
    if (S.L[i] < from * S.len) continue;
    const p = S.P[i]; if (!p[2]) { cur = null; continue; }
    if (!cur) { cur = []; runs.push(cur); }
    cur.push(msXY(V, [K.x0 + K.dir * p[0] * K.s, K.y0 + p[1] * K.s, 0]));
  }
  if (cur && e.down) cur.push(msXY(V, msTip(K, u)));
  return runs.filter((q) => q.length > 1);
}
function msInk(V, K, u, o = {}) { msRaw(() => msInk0(V, K, u, o)); }
function msInk0(V, K, u, o) {
  const a = o.a === undefined ? 1 : o.a; if (a <= 0.01 || u <= 0.002) return;
  screenSpace();
  const R = msInkPts(V, K, u, o.from || 0), w = (o.w || 1.35) * V.gk * (K.w || 1), col = o.col || MSC.ink;
  for (const P of R) poly(ctx, P, w * (o.rimW || 1.95), rgba(o.rim || (V.side === 'B' ? '#0A1440' : '#4A1420'), 0.62 * a));
  for (const P of R) poly(ctx, P, w * 1.22, rgba(col, a));
  if (o.core !== 0) for (const P of R) poly(ctx, P, w * 0.46, rgba('#FFFFFF', 0.9 * a));
  const g = o.glow === undefined ? 0.4 : o.glow;
  if (g > 0.01) for (const P of R) poly(gctx, P, w * 2.3, rgba(o.glowCol || col, g * a));
}
// drips: water running down from the low points of a stroke once the finger has passed. seeds fixed per stroke
// (found on the path itself: every spot where the line turns upward again near the bottom of a letter)
const MS_LOWS = (() => { const S = MS_SIG, o = []; for (let i = 2; i < S.P.length - 2; i++) { const p = S.P[i]; if (p[2] && p[1] < 0.07 && p[1] <= S.P[i - 1][1] && p[1] < S.P[i + 1][1] && (!o.length || S.L[i] / S.len - o[o.length - 1] > 0.04)) o.push(S.L[i] / S.len); } return o; })();
function msDrips(V, K, tt, ta, tb, o = {}) { msRaw(() => msDrips0(V, K, tt, ta, tb, o)); }
function msDrips0(V, K, tt, ta, tb, o) {
  const a = o.a === undefined ? 1 : o.a; if (a <= 0.01) return;
  screenSpace();
  MS_LOWS.forEach((lu, i) => {
    let lo = 0, hi = 1; for (let j = 0; j < 14; j++) { const m = (lo + hi) / 2; if (msU(lerp(ta, tb, m), ta, tb) < lu) lo = m; else hi = m; }
    const t0 = lerp(ta, tb, lo) + 0.3 + 0.5 * hash(i * 3.1 + (o.seed || 1)), d = tt - t0; if (d <= 0) return;
    const L = (o.len || 9) * (0.45 + 0.8 * hash(i * 7.7 + (o.seed || 1))) * (1 - Math.exp(-d * 0.55)) * K.s / MS.unit;
    const p = msTip(K, lu), q0 = msXY(V, [p[0], p[1] - 0.5, 0]), q1 = msXY(V, [p[0] + 0.12 * Math.sin(i), p[1] - 0.5 - L, 0]), w = 0.42 * V.gk;
    line(ctx, q0[0], q0[1], q1[0], q1[1], w, rgba(o.col || MSC.ink, 0.62 * a)); circle(ctx, q1[0], q1[1], w * 1.05, rgba(o.col || MSC.ink, 0.85 * a)); circle(ctx, q1[0] - w * 0.3, q1[1] - w * 0.35, w * 0.35, rgba('#FFFFFF', 0.95 * a));
  });
}
// the fog itself. o: {amt 0..1, tint, cuts: [{K, u, w}] (written lines), patches: [[x, y, rx, ry, amt, seed, line, feather]] (wiped holes, cm;
// line 0..1 = the rim and the streaks, feather = the edge's blur in half-size px: a big soft hole for a close-up, so no ring round his head),
// marks: [[x, y, r]] (fingertips), top 0..1 (thinner toward the top)}
function msFog(V, t, o = {}) {
  const amt = o.amt === undefined ? 0.86 : o.amt; if (amt <= 0.01) return;
  const a = fpP(V, [V.side === 'F' ? MS.x1 : MS.x0, MS.y1, 0]), b = fpP(V, [V.side === 'F' ? MS.x0 : MS.x1, 0, 0]);
  msRaw(() => {
    msSmx.setTransform(1, 0, 0, 1, 0, 0); msSmx.globalCompositeOperation = 'copy'; msSmx.filter = 'blur(1.6px)'; msSmx.imageSmoothingEnabled = true; msSmx.imageSmoothingQuality = 'high';
    msSmx.drawImage(mainC, 0, 0, W / 12, H / 12); msSmx.filter = 'none'; msSmx.globalCompositeOperation = 'source-over';
    const c = msFx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W / 2, H / 2);
    c.save(); c.setTransform(0.5, 0, 0, 0.5, 0, 0); c.translate(V.cx, V.cy); c.rotate(V.roll || 0); c.translate(-V.cx, -V.cy);
    const pr = V.roll ? Object.assign({}, V, { roll: 0 }) : V, a0 = fpP(pr, [V.side === 'F' ? MS.x1 : MS.x0, MS.y1, 0]), b0 = fpP(pr, [V.side === 'F' ? MS.x0 : MS.x1, 0, 0]);
    c.beginPath(); c.rect(a0[0], a0[1], b0[0] - a0[0], b0[1] - a0[1]); c.clip();
    c.setTransform(0.5, 0, 0, 0.5, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(msSmC, 0, 0, W, H);
    // the white of the steam, thicker at the bottom and the sides
    const g = c.createLinearGradient(0, a0[1], 0, b0[1]); const tn = o.tint || '#DCE6FF', q = o.white === undefined ? 0.42 : o.white;
    g.addColorStop(0, rgba(tn, q * 0.72)); g.addColorStop(0.55, rgba(tn, q)); g.addColorStop(1, rgba(tn, Math.min(1, q * 1.25))); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // cloudy patches
    c.globalCompositeOperation = 'destination-out'; c.drawImage(MS_MOTTLE, a0[0], a0[1], b0[0] - a0[0], b0[1] - a0[1]);
    // wiped holes: rubbed clear with a sleeve, an uneven edge, thin streaks left inside
    for (const P of o.patches || []) {
      const p = fpP(pr, [P[0], P[1], 0]), rx = P[2] * V.gk, ry = P[3] * V.gk, am = P[4] === undefined ? 1 : P[4], sd = P[5] || 0;
      const edge = (q) => { c.beginPath(); for (let i = 0; i <= 140; i++) { const a = (i / 140) * Math.PI * 2, r = q * (1 + 0.035 * Math.sin(a * 5 + sd) + 0.028 * Math.sin(a * 9 + 2 + sd) + 0.02 * Math.sin(a * 17 + 1)); c[i ? 'lineTo' : 'moveTo'](p[0] + Math.cos(a) * rx * r, p[1] + Math.sin(a) * ry * r); } c.closePath(); };
      c.save(); c.filter = `blur(${P[7] || 3}px)`; edge(1); c.fillStyle = `rgba(0,0,0,${0.93 * am})`; c.fill(); c.filter = 'none'; c.restore();
      c.save(); edge(0.99); c.clip(); c.globalCompositeOperation = 'source-over'; c.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const q = 0.30 + 0.075 * i, a0 = 1.3 * hash(i * 3.1 + sd) - 0.4, a1 = a0 + 1.2 + 1.7 * hash(i * 5.3 + sd); c.beginPath(); c.ellipse(p[0], p[1], rx * q * 1.12, ry * q * 1.08, 0, a0 + (i % 2) * Math.PI, a1 + (i % 2) * Math.PI); c.lineWidth = (0.18 + 0.32 * hash(i * 7.9)) * V.gk; c.strokeStyle = rgba(tn, 0.20 * am * (P[6] === undefined ? 1 : P[6])); c.stroke(); }
      c.restore();
    }
    for (const m of o.marks || []) { const p = fpP(pr, [m[0], m[1], 0]); c.fillStyle = 'rgba(0,0,0,0.9)'; c.beginPath(); c.arc(p[0], p[1], m[2] * V.gk, 0, 7); c.fill(); }
    // the written lines are clear glass
    c.setTransform(0.5, 0, 0, 0.5, 0, 0);
    for (const s of o.cuts || []) for (const P of msInkPts(V, s.K, s.u, s.from || 0)) poly(c, P, (s.w || 1.35) * V.gk * 2.1 * (s.K.w || 1), `rgba(0,0,0,${s.a === undefined ? 1 : s.a})`);
    c.restore(); c.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = amt; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(msFogC, 0, 0, W, H); ctx.restore();
    for (const P of o.patches || []) { if (P[4] !== undefined && P[4] < 0.4) continue; const p = fpP(V, [P[0], P[1], 0]), sd = P[5] || 0; ctx.beginPath(); for (let i = 0; i <= 140; i++) { const a = (i / 140) * Math.PI * 2, r = 1 + 0.035 * Math.sin(a * 5 + sd) + 0.028 * Math.sin(a * 9 + 2 + sd) + 0.02 * Math.sin(a * 17 + 1); ctx[i ? 'lineTo' : 'moveTo'](p[0] + Math.cos(a) * P[2] * V.gk * r, p[1] + Math.sin(a) * P[3] * V.gk * r); } ctx.closePath(); ctx.lineWidth = 0.32 * V.gk; ctx.strokeStyle = rgba('#FFFFFF', 0.42 * amt * (P[6] === undefined ? 1 : P[6])); ctx.stroke(); }
    // beads of water that catch the light
    screenSpace();
    for (const d of MS_BEADS) { const p = fpP(V, [d.x, d.y, 0]); if (p[0] < -10 || p[0] > W + 10 || p[1] < -10 || p[1] > H + 10) continue; const r2 = d.r * V.gk; circle(ctx, p[0], p[1], r2, rgba('#FFFFFF', 0.10 * amt)); circle(ctx, p[0] - r2 * 0.3, p[1] - r2 * 0.35, r2 * 0.42, rgba('#FFFFFF', 0.55 * d.a * amt)); }
    if (o.shine !== 0) {  // two long slanted reflections on the pane
      ctx.save(); ctx.beginPath(); ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
      for (const [u, wd, al] of [[0.16, 0.10, 0.055], [0.30, 0.035, 0.05]]) { const x = lerp(a[0], b[0], u), wq = wd * (b[0] - a[0]), hh = b[1] - a[1]; ctx.beginPath(); ctx.moveTo(x + hh * 0.22, a[1]); ctx.lineTo(x + hh * 0.22 + wq, a[1]); ctx.lineTo(x + wq - hh * 0.22, b[1]); ctx.lineTo(x - hh * 0.22, b[1]); ctx.closePath(); ctx.fillStyle = rgba('#DDEBFF', al * (o.shine || 1)); ctx.fill(); }
      ctx.restore();
    }
  });
}

// ---------------------------------------------------------------- the hands
function msGeo(t, tr = 0, bend = 0) {
  const b = { I: [0.04 + 0.12 * bend, 0.07 + 0.26 * bend, 0.04 + 0.2 * bend], M: S7P.fist, R: S7P.fist, L: S7P.fist };
  const G = s7Geo({ b, lean: { I: -0.02, M: 0, R: 0.03, L: 0.06 }, thumb: 0, t, chunk: 1.16, tremble: tr ? { I: tr } : {} });
  G.thumb.pts = TP_THUMB.wrap.map((p) => p.slice()); return G;
}
// a pointing hand whose fingertip is on `tip`, coming from `from` (a shoulder or an elbow in the world)
function msArm(side, tip, from, o = {}) {
  const d = fv.norm(fv.sub(tip, from)), sc = o.sc || MS.sc, G = o.G || msGeo(o.t || 0, o.tr || 0, o.bend || 0);
  const base = { head: Math.atan2(d[0], -d[2]), pitch: Math.asin(clamp(d[1], -0.999, 0.999)), roll: o.roll || 0, sc };
  const X0 = tpXf(side, { x: 0, y: 0, z: 0, ...base }), off = X0.toW(fkTip(G, 'I', 0.15));
  const X = tpXf(side, { x: tip[0] - off[0], y: tip[1] - off[1], z: tip[2] - off[2], ...base });
  return { X, G, side };
}
function msHands(V, list, o = {}) {
  screenSpace();
  const L = list.filter(Boolean).slice().sort((a, b) => tbDepth(V, b.X.wrist) - tbDepth(V, a.X.wrist));
  for (const h of L) h.P2 = tpProj(V, h.X);
  if (o.sleeves) for (const h of L) {                 // through his own eyes: the sleeve runs on past the elbow, out of the frame
    let run = 80, to; do { to = fv.add(h.X.elbow, fv.mul(h.X.fwd, -run)); run -= 5; } while (run > 5 && tbDepth(V, to) < 9);
    const el = fpP(V, h.X.elbow), be = fpP(V, to);
    if (tbDepth(V, h.X.elbow) > 6) { actor(() => line(ctx, el[0], el[1], be[0], be[1], 8.6 * MS.sc * el[2], PAL.coat)); gctx.save(); gctx.globalCompositeOperation = 'destination-out'; line(gctx, el[0], el[1], be[0], be[1], 8.6 * MS.sc * el[2], '#000'); gctx.restore(); }
  }
  for (const h of L) actor(() => tpDrawHand(ctx, h.P2, h.G, h.o || {}));
  gctx.save(); gctx.globalCompositeOperation = 'destination-out'; for (const h of L) tpDrawHand(gctx, h.P2, h.G, h.o || {}); gctx.restore();
}

// ---------------------------------------------------------------- him, inside, seen from the yard
// S: {face, hx, headY (where his head's middle is, cm), z, hrot, hdy, lean, tips: {R, L} (world points; his eyes follow
// them, one each), tongue 0..1, X: {R, L} (the arms), post(c, r, st)}
function msHero(V, t, S) {
  const pose = JSON.parse(JSON.stringify(POSES.sit)); pose.lean = S.lean || 0;
  const HZ = S.z === undefined ? MS.heroZ : S.z, oY = S.headY - 282 * MS.RU, q = fpP(V, [S.hx || 0, oY, HZ]), z = q[2] * MS.RU, cam = fp2D(q[0], q[1], z);
  if (V.roll) cam.rot = V.roll;
  if (S.legs !== false) {                                           // his trousers, down behind the sill (the rig is only drawn to the hem)
    const at = (x, y) => msXY(V, [(S.hx || 0) + x, S.headY + y, HZ + 1]), a = at(15.4, -56), b = at(-15.4, -56), d = at(-14.6, -150), e = at(14.6, -150), m0 = at(0, -72), m1 = at(0, -150);
    actor(() => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(d[0], d[1]); ctx.lineTo(e[0], e[1]); ctx.closePath(); ctx.fillStyle = PAL.pants || '#5A4A6E'; ctx.fill(); });
    paint(() => line(ctx, m0[0], m0[1], m1[0], m1[1], 9, 'rgba(20,12,40,0.45)'));
  }
  const st = { x: 0, y: 0, s: 1, pose, face: S.face, noArms: true, noLegs: true, headRot: S.hrot || 0, headDX: S.hdx || 0, headDY: S.hdy || 0 };
  const r = charLayer(cam, st, t, { pal: S.pal || PAL, ambient: 0, post: (lc, rr) => {
    lc.save(); lc.translate(rr.head[0] + st.headDX, rr.head[1] + st.headDY); lc.rotate(rr.lean + st.headRot);
    if (S.tips) paint(() => msEyes(lc, V, S, cam, rr, st));
    if (S.tongue > 0.02) paint(() => msTongue(lc, S.tongue, t));
    if (S.head) S.head(lc, rr, st);
    lc.restore();
    if (S.post) S.post(lc, rr, st);
  } });
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  const a = r.lean + st.headRot, hx = r.head[0] + st.headDX, hy = r.head[1] + st.headDY;
  const toHead = (x, y) => { const c = Math.cos(a), s = Math.sin(a); return toScreen(cam, hx + x * c - y * s, hy + x * s + y * c); };
  const out = { r, st, cam, z, toHead, head: toHead(0, 0), shR: toScreen(cam, r.shL[0], r.shL[1]), shL: toScreen(cam, r.shR[0], r.shR[1]) };
  screenSpace();
  if (S.hang) for (const sd of S.hang) {                  // an arm that just hangs: 1 = his right (screen left), -1 = his left
    const sh = sd > 0 ? out.shR : out.shL, x = sh[0] - sd * 13 * z, y = sh[1] + 128 * z;
    actor(() => { line(ctx, sh[0], sh[1], x, y, 45 * z, PAL.coat); circle(ctx, sh[0], sh[1], 22 * z, PAL.coat); });
  }
  if (S.X) actor(() => { for (const [sh, h] of [[out.shR, S.X.R], [out.shL, S.X.L]]) if (h) { const el = fpP(V, h.X.elbow), w = 46 * z; line(ctx, sh[0], sh[1], el[0], el[1], w, PAL.coat); circle(ctx, el[0], el[1], w * 0.52, PAL.coatSh); } });
  return out;
}
// him from behind (the camera is in the room; he faces the glass): hair, ears, the hood, the backpack his green straps belong
// to, and both hands behind his back, thumbs going round (so it isn't his hands). S: {hx, hy, z (his head's middle), rot}. Units as in
// the rig, round his head
function msBackHero(V, t, S) {
  const p = fpP(V, [S.hx, S.hy, S.z]), u = p[2] * MS.RU, b = fpP(V, [S.hx * 0.86 + V.C[0] * 0.14, S.hy, S.z + 10]), ub = b[2] * MS.RU, P = PAL, cs = Math.cos(S.rot || 0), sn = Math.sin(S.rot || 0);
  const B = (x, y) => [b[0] + x * ub, b[1] + y * ub], H1 = (x, y) => [p[0] + (x * cs - y * sn) * u, p[1] + (x * sn + y * cs) * u];
  const body = (c) => {
    const q = (f, col) => { c.beginPath(); f(); c.closePath(); c.fillStyle = col; c.fill(); }, M = (x, y) => c.moveTo(...B(x, y)), L = (x, y) => c.lineTo(...B(x, y)), Q = (x, y, x2, y2) => c.quadraticCurveTo(...B(x, y), ...B(x2, y2));
    q(() => { M(-58, 186); L(58, 186); L(56, 640); L(5, 640); L(0, 272); L(-5, 640); L(-56, 640); }, P.pants);
    q(() => { M(-44, 88); Q(-74, 96, -78, 134); L(-90, 222); Q(0, 244, 90, 222); L(78, 134); Q(74, 96, 44, 88); }, P.coat);
    for (const e of [-1, 1]) { c.beginPath(); c.moveTo(...B(e * 60, 118)); c.lineTo(...B(e * 104, 170)); c.lineWidth = 46 * ub; c.lineCap = 'round'; c.strokeStyle = P.coat; c.stroke(); }
    q(() => { M(-46, 116); Q(-50, 100, -30, 98); L(30, 98); Q(50, 100, 46, 116); L(50, 160); Q(48, 176, 30, 176); L(-30, 176); Q(-48, 176, -50, 160); }, P.strap);
    c.beginPath(); c.ellipse(...B(0, 90), 72 * ub, 27 * ub, 0, 0, 7); c.fillStyle = P.coatDk; c.fill();
  };
  // the forearms come back round behind him: one hand holds the other, the thumbs twiddle
  const arms = (c, shade) => {
    const ln = (x0, y0, x1, y1, w0, col) => { c.beginPath(); c.moveTo(...B(x0, y0)); c.lineTo(...B(x1, y1)); c.lineWidth = w0 * ub; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); }, dot = (x, y, rx, ry, a, col) => { c.beginPath(); c.ellipse(...B(x, y), rx * ub, ry * ub, a, 0, 7); c.fillStyle = col; c.fill(); };
    const go = (f) => (shade ? actor(f) : f()), ph = S.ph || 0;
    for (const e of [1, -1]) go(() => { ln(e * 104, 170, e * 46, 202, 38, P.coat); ln(e * 48, 201, e * 40, 206, 40, P.coatSh); ln(e * 34, 208, e * 20, 212, 27, P.skin); });
    go(() => { dot(-10, 216, 25, 20, 0.12, P.skin); for (let i = 0; i < 4; i++) dot(-26 + i * 11, 232 - Math.abs(i - 1.5) * 1.6, 6.4, 8.4, 0, P.skin); });
    go(() => { dot(12, 212, 24, 19, -0.12, P.skin); for (let i = 0; i < 4; i++) dot(-4 + i * 11, 227 - Math.abs(i - 1.5) * 1.6, 6.4, 8.4, 0, P.skin); });
    if (shade) paint(() => { for (let i = 0; i < 3; i++) ln(1.5 + i * 11, 220, 1.5 + i * 11, 231, 1.8, P.skinSh); });
    go(() => { for (const [k, bx] of [[0, -8], [Math.PI, 12]]) ln(bx, 200, bx + (k ? -9 : 9) + 7 * Math.cos(ph + k), 188 + 6 * Math.sin(ph + k), 11, P.skin); });
  };
  const head = (c) => {
    const a = S.rot || 0, el = (x, y, rx, ry, col) => { c.beginPath(); c.ellipse(...H1(x, y), rx * u, ry * u, a, 0, 7); c.fillStyle = col; c.fill(); };
    c.beginPath(); c.moveTo(...H1(0, 40)); c.lineTo(...H1(0, 92)); c.lineWidth = 42 * u; c.lineCap = 'butt'; c.strokeStyle = P.skinSh; c.stroke();
    el(-66, 8, 13, 17, P.skin); el(66, 8, 13, 17, P.skin); el(0, 0, 66, 66, P.skin);
    c.beginPath(); c.moveTo(...H1(-67, 14)); c.bezierCurveTo(...H1(-84, -48), ...H1(-44, -80), ...H1(0, -79)); c.bezierCurveTo(...H1(44, -80), ...H1(84, -48), ...H1(67, 14));
    c.quadraticCurveTo(...H1(58, 40), ...H1(40, 41)); c.lineTo(...H1(30, 52)); c.lineTo(...H1(16, 44)); c.lineTo(...H1(3, 57)); c.lineTo(...H1(-13, 44)); c.lineTo(...H1(-28, 53)); c.lineTo(...H1(-41, 41)); c.quadraticCurveTo(...H1(-58, 40), ...H1(-67, 14)); c.closePath(); c.fillStyle = P.hair; c.fill();
  };
  screenSpace();
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); gctx.globalCompositeOperation = 'destination-out'; body(gctx); arms(gctx, false); head(gctx); gctx.restore();
  actor(() => body(ctx));
  paint(() => {                                          // the backpack: a lid, a pocket, its zip; the hood's fold
    const L = (x0, y0, x1, y1, w0, col) => line(ctx, ...B(x0, y0), ...B(x1, y1), w0 * ub, col);
    L(-45, 142, 45, 142, 5, P.strapSh); L(0, 142, 0, 155, 8, '#FFD447');
    ctx.beginPath(); ctx.moveTo(...B(-56, 92)); ctx.quadraticCurveTo(...B(0, 112), ...B(56, 92)); ctx.lineWidth = 4 * ub; ctx.strokeStyle = 'rgba(90,50,0,0.35)'; ctx.stroke();
  });
  actor(() => head(ctx));
  paint(() => {                                          // the crown's whorl, the ears' insides
    ctx.lineCap = 'round'; ctx.strokeStyle = rgba(P.hairHi, 0.85); ctx.lineWidth = 4.5 * u;
    for (const [a, r0, r1] of [[-2.9, 9, 40], [-1.9, 10, 36], [-0.9, 9, 42], [0.2, 10, 46], [1.5, 9, 44]]) { ctx.beginPath(); for (let k = 0; k <= 8; k++) { const f = k / 8, an = a + 1.35 * f, r = lerp(r0, r1, f), q = H1(3 + Math.cos(an) * r * 1.12, -30 + Math.sin(an) * r * 0.92); ctx[k ? 'lineTo' : 'moveTo'](q[0], q[1]); } ctx.stroke(); }
    for (const e of [-1, 1]) { ctx.beginPath(); ctx.ellipse(...H1(e * 69, 9), 6 * u, 9 * u, S.rot || 0, 0, 7); ctx.fillStyle = P.skinSh; ctx.fill(); }
  });
  arms(ctx, true);
}
// each eye follows its own hand (head units; over the rig's eyes, which look straight ahead)
function msEyes(c, V, S, cam, rr, st) {
  const f = S.face, bl = typeof actBlinkAt === 'function' && !S.noBlink ? actBlinkAt(LK.t || 0) : 0;
  if (bl > 0.25 || (f.blink || 0) > 0.6) return;
  for (const s of [-1, 1]) {                            // screen-left eye (his right) follows his right hand
    const tip = s < 0 ? S.tips.R : S.tips.L; if (!tip) continue;
    const p = msXY(V, tip), e = toScreen(cam, rr.head[0] + st.headDX + s * 24, rr.head[1] + st.headDY - 2), dx = p[0] - e[0], dy = p[1] - e[1], d = Math.hypot(dx, dy) || 1;
    const ry = 16 * f.eyeOpen, rx = 14 * Math.min(1.15, 0.9 + f.eyeOpen * 0.1);
    ellipse(c, s * 24, -2, rx, ry, '#FFFFFF');
    const k = S.eyeK === undefined ? 1 : S.eyeK, ex = s * 24 + (dx / d) * 6.2 * k, ey = -2 + (dy / d) * 7.4 * k;
    circle(c, ex, ey, 7.5 * f.pupil, PAL.pupil); circle(c, ex - 2.2, ey - 2.8, 2.6, '#FFFFFF');
    if (f.blink > 0.05) { c.save(); c.beginPath(); c.ellipse(s * 24, -2, rx + 1, ry + 1, 0, 0, 7); c.clip(); c.fillStyle = PAL.skin; c.fillRect(s * 24 - 18, -4 - ry, 36, (2 * ry + 2) * f.blink); line(c, s * 24 - 16, -2 - ry + 2 * ry * f.blink, s * 24 + 16, -2 - ry + 2 * ry * f.blink, 3.5, '#6A3526'); c.restore(); }
  }
}
function msTongue(c, k, t) {                            // the tip of his tongue out of the corner of his mouth, working along
  const w = 0.16 * Math.sin(t * loopW(5.2)); c.save(); c.translate(15, 41); c.rotate(-0.55 + w); c.scale(k, k);
  ellipse(c, 8, 1, 14, 8.5, '#B8404E'); ellipse(c, 9, 0, 12.5, 7, '#F0707E'); line(c, 2, 0, 15, 0, 2, 'rgba(160,40,60,0.55)'); c.restore();
}

// ---------------------------------------------------------------- the room (behind him, seen from the yard), painted once
let MS_ROOM = null, MS_YARD = null;
const MSR = { px: 7, x0: -150, y1: 210, w: 300, h: 250, z: 175 };      // world x -150..150, y 210..-40 at z 175; mirrored (x runs to the left)
const MSR_FIRE = [-78, 14], MSR_LAMP = [104, 62];
function msPaintRoom() {
  const a = mkCanvas(MSR.w * MSR.px, MSR.h * MSR.px), c = a.getContext('2d'), X = (x) => (MSR.w / 2 - x) * MSR.px, Y = (y) => (MSR.y1 - y) * MSR.px, u = MSR.px;
  const g = c.createLinearGradient(0, 0, 0, a.height); g.addColorStop(0, '#C2413A'); g.addColorStop(0.55, '#E8693F'); g.addColorStop(1, '#B23A34'); c.fillStyle = g; c.fillRect(0, 0, a.width, a.height);
  for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(255,205,120,0.10)'; c.fillRect(i * 12 * u, 0, 5 * u, a.height); }
  c.fillStyle = '#7C2A34'; c.fillRect(0, Y(14), a.width, 60 * u); c.fillStyle = '#F2B45A'; c.fillRect(0, Y(16), a.width, 2 * u);
  // the fireplace (bricks, a mantel, a fire)
  const fx = X(MSR_FIRE[0]); c.fillStyle = '#8E3B3E'; c.fillRect(fx - 34 * u, Y(56), 68 * u, 100 * u);
  for (let r = 0; r < 12; r++) for (let k = 0; k < 7; k++) { rrect(c, fx - 34 * u + (k * 10 + (r % 2 ? 0 : 5)) * u, Y(55 - r * 5), 9 * u, 4.2 * u, 4); c.fillStyle = (r * 3 + k) % 4 ? '#B5524A' : '#C86A55'; c.fill(); }
  rrect(c, fx - 40 * u, Y(62), 80 * u, 7 * u, 10); c.fillStyle = '#F0D2A2'; c.fill();
  c.beginPath(); c.moveTo(fx - 20 * u, Y(-8)); c.lineTo(fx - 20 * u, Y(24)); c.quadraticCurveTo(fx, Y(42), fx + 20 * u, Y(24)); c.lineTo(fx + 20 * u, Y(-8)); c.closePath(); c.fillStyle = '#2A0E16'; c.fill();
  for (const [dx, h, col] of [[0, 32, '#FF8A1E'], [-9, 22, '#FFB52E'], [9, 24, '#FFB52E'], [0, 18, '#FFF0A0']]) { c.beginPath(); c.moveTo(fx + (dx - 8) * u, Y(-6)); c.quadraticCurveTo(fx + (dx - 9) * u, Y(h * 0.5), fx + dx * u, Y(h)); c.quadraticCurveTo(fx + (dx + 9) * u, Y(h * 0.5), fx + (dx + 8) * u, Y(-6)); c.closePath(); c.fillStyle = col; c.fill(); }
  for (const [dx, col] of [[-26, '#7FE9FF'], [-14, '#FFD447'], [24, '#4DD9A8']]) { rrect(c, fx + (dx - 4) * u, Y(76), 8 * u, 14 * u, 10); c.fillStyle = col; c.fill(); }
  // a picture of a mountain over it
  rrect(c, fx - 24 * u, Y(118), 48 * u, 34 * u, 8); c.fillStyle = '#FFD98A'; c.fill(); c.fillStyle = '#4C7BD9'; c.fillRect(fx - 20 * u, Y(114), 40 * u, 26 * u); c.beginPath(); c.moveTo(fx - 20 * u, Y(88)); c.lineTo(fx - 4 * u, Y(108)); c.lineTo(fx + 6 * u, Y(97)); c.lineTo(fx + 13 * u, Y(103)); c.lineTo(fx + 20 * u, Y(88)); c.closePath(); c.fillStyle = '#F6FAFF'; c.fill();
  // a floor lamp and an armchair on the other side, a shelf of books
  const lx = X(MSR_LAMP[0]); c.fillStyle = '#5A2A2E'; c.fillRect(lx - 1.2 * u, Y(58), 2.4 * u, 100 * u); c.beginPath(); c.moveTo(lx - 12 * u, Y(80)); c.lineTo(lx + 12 * u, Y(80)); c.lineTo(lx + 20 * u, Y(54)); c.lineTo(lx - 20 * u, Y(54)); c.closePath(); c.fillStyle = '#FFE9A8'; c.fill();
  rrect(c, lx - 10 * u, Y(30), 58 * u, 70 * u, 60); c.fillStyle = '#1E8C86'; c.fill(); rrect(c, lx - 18 * u, Y(6), 74 * u, 40 * u, 50); c.fillStyle = '#27A69C'; c.fill();
  const bx = X(62); c.fillStyle = '#8A4A2C'; c.fillRect(bx - 22 * u, Y(150), 44 * u, 170 * u);
  const cols = ['#FFD447', '#4DD9A8', '#7FE9FF', '#FF5A6E', '#C8A8FF', '#FFF1DC'], r = mulberry32(12);
  for (let s = 0; s < 5; s++) { c.fillStyle = '#5E2E1C'; c.fillRect(bx - 20 * u, Y(147 - s * 24), 40 * u, 21 * u); let x = -19; while (x < 15) { const w = 3 + 3 * r(), h = 12 + 7 * r(); c.fillStyle = cols[Math.floor(r() * 6)]; c.fillRect(bx + x * u, Y(126 - s * 24 + h), w * u, h * u); x += w + 0.6; } }
  const b = mkCanvas(a.width, a.height), d = b.getContext('2d'); d.filter = 'blur(9px)'; d.drawImage(a, 0, 0); d.filter = 'none'; return b;
}
function msRoom(V, t, o = {}) {
  const q = fpP(V, [0, MSR.y1 - MSR.h / 2, MSR.z]), k = q[2];
  screenSpace(); ctx.fillStyle = '#B23A34'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(q[0], q[1]); if (V.roll) ctx.rotate(V.roll); ctx.scale(k / MSR.px, k / MSR.px); ctx.drawImage(MS_ROOM, -MS_ROOM.width / 2, -MS_ROOM.height / 2); ctx.restore();
  screenSpace();
  const f = fpP(V, [MSR_FIRE[0], MSR_FIRE[1], MSR.z]), l = fpP(V, [MSR_LAMP[0], MSR_LAMP[1], MSR.z]), fl = 0.8 + 0.12 * Math.sin(t * loopW(9)) + 0.08 * Math.sin(t * loopW(23) + 1), g = o.glow === undefined ? 1 : o.glow;
  softDot(ctx, f[0], f[1], 95 * k, '#FFB050', 0.42 * fl); softDot(gctx, f[0], f[1], 52 * k, '#FF8A2A', 0.34 * fl * g);
  softDot(ctx, l[0], l[1], 100 * k, '#FFE2A0', 0.34); softDot(gctx, l[0], l[1], 38 * k, '#FFCF70', 0.30 * g);
}

// ---------------------------------------------------------------- the yard at night (behind the glass, through his eyes)
const MSY = { px: 2.2, w: 760, h: 640, y1: 420, z: -420 };              // world x -380..380, y 420..-220 at z -420
const MSY_LAMPS = [];
function msPaintYard() {
  const a = mkCanvas(MSY.w * MSY.px, MSY.h * MSY.px), c = a.getContext('2d'), X = (x) => (x + MSY.w / 2) * MSY.px, Y = (y) => (MSY.y1 - y) * MSY.px, u = MSY.px, r = mulberry32(5);
  const g = c.createLinearGradient(0, 0, 0, Y(20)); g.addColorStop(0, '#0B1152'); g.addColorStop(0.45, '#2233A6'); g.addColorStop(0.8, '#5A5FE0'); g.addColorStop(1, '#B58CF0'); c.fillStyle = g; c.fillRect(0, 0, a.width, a.height);
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * r()})`; c.beginPath(); c.arc(r() * a.width, r() * Y(120), 1.2 + 2.2 * r(), 0, 7); c.fill(); }
  c.fillStyle = 'rgba(255,240,200,0.25)'; c.beginPath(); c.arc(X(232), Y(322), 46 * u, 0, 7); c.fill(); c.fillStyle = '#FFF4CC'; c.beginPath(); c.arc(X(232), Y(322), 30 * u, 0, 7); c.fill(); c.fillStyle = 'rgba(230,205,150,0.5)'; for (const [dx, dy, q] of [[-9, 6, 6], [8, -5, 8], [4, 12, 4]]) { c.beginPath(); c.arc(X(232 + dx), Y(322 + dy), q * u, 0, 7); c.fill(); }
  const hill = (yy, amp, col, ph, f) => { c.beginPath(); c.moveTo(0, a.height); for (let i = 0; i <= 60; i++) c.lineTo((i / 60) * a.width, Y(yy + amp * Math.sin(i * f + ph) + amp * 0.4 * Math.sin(i * f * 2.3 + ph * 2))); c.lineTo(a.width, a.height); c.closePath(); c.fillStyle = col; c.fill(); };
  hill(92, 26, '#4A58C8', 0.5, 0.17); hill(58, 18, '#7D92EE', 2.0, 0.14);
  // two houses with lit windows
  for (const [hx, hy, s, col] of [[-196, 34, 1.0, '#7A3A78'], [214, 30, 1.15, '#5C3F9A']]) {
    c.fillStyle = col; c.fillRect(X(hx - 42 * s), Y(hy + 58 * s), 84 * s * u, 80 * s * u); c.beginPath(); c.moveTo(X(hx - 54 * s), Y(hy + 54 * s)); c.lineTo(X(hx), Y(hy + 100 * s)); c.lineTo(X(hx + 54 * s), Y(hy + 54 * s)); c.closePath(); c.fillStyle = '#F2F7FF'; c.fill();
    for (const [dx, dy] of [[-22, 34], [18, 34], [-22, 8], [18, 8]]) { rrect(c, X(hx + (dx - 9) * s), Y(hy + (dy + 9) * s), 20 * s * u, 18 * s * u, 4); c.fillStyle = '#FFD36A'; c.fill(); MSY_LAMPS.push([hx + dx * s, hy + dy * s]); }
  }
  const pine = (px, py, s, col) => { for (let i = 0; i < 4; i++) { const y0 = py + s * (1 - i * 0.2), w = s * (0.13 + i * 0.075); c.beginPath(); c.moveTo(X(px), Y(y0)); c.lineTo(X(px - w), Y(y0 - s * 0.34)); c.lineTo(X(px + w), Y(y0 - s * 0.34)); c.closePath(); c.fillStyle = col; c.fill(); c.beginPath(); c.moveTo(X(px), Y(y0)); c.lineTo(X(px - w * 0.62), Y(y0 - s * 0.21)); c.quadraticCurveTo(X(px), Y(y0 - s * 0.14), X(px + w * 0.62), Y(y0 - s * 0.21)); c.closePath(); c.fillStyle = '#EAF2FF'; c.fill(); } };
  for (const [x, y, s] of [[-300, 12, 130], [-262, 0, 96], [-108, 26, 88], [-76, 22, 66], [92, 24, 74], [128, 14, 104], [300, 6, 142], [338, -6, 110]]) pine(x, y, s, '#1D4E8C');
  hill(8, 9, '#DDE8FF', 0.9, 0.11); hill(-22, 6, '#F4F8FF', 2.6, 0.1);
  // a fence with snow on it
  for (let i = -9; i <= 9; i++) { if (Math.abs(i) < 2) continue; const x = i * 38; rrect(c, X(x) - 5 * u, Y(16), 10 * u, 46 * u, 5); c.fillStyle = '#5B3C74'; c.fill(); c.beginPath(); c.arc(X(x), Y(17), 7 * u, Math.PI, 0); c.fillStyle = '#FFFFFF'; c.fill(); }
  c.fillStyle = '#5B3C74'; c.fillRect(0, Y(4), X(-62), 6 * u); c.fillRect(X(62), Y(4), a.width, 6 * u);
  const b = mkCanvas(a.width, a.height), d = b.getContext('2d'); d.filter = 'blur(2.2px)'; d.drawImage(a, 0, 0); d.filter = 'none'; return b;
}
function msYard(V, t) {
  const q = fpP(V, [0, MSY.y1 - MSY.h / 2, MSY.z]), k = q[2];
  screenSpace(); ctx.fillStyle = '#0B1152'; ctx.fillRect(0, 0, W, q[1]); ctx.fillStyle = '#F4F8FF'; ctx.fillRect(0, q[1], W, H);
  ctx.save(); ctx.translate(q[0], q[1]); if (V.roll) ctx.rotate(V.roll); ctx.scale(k / MSY.px, k / MSY.px); ctx.drawImage(MS_YARD, -MS_YARD.width / 2, -MS_YARD.height / 2); ctx.restore(); screenSpace();
  for (const [x, y] of MSY_LAMPS) { const p = fpP(V, [x, y, MSY.z]); softDot(gctx, p[0], p[1], 26 * k, '#FFC24A', 0.5); }
  const m = fpP(V, [232, 322, MSY.z]); softDot(gctx, m[0], m[1], 70 * k, '#FFF0C0', 0.35);
  // the snow between the yard and the glass
  paint(() => { for (let i = 0; i < 90; i++) { const z = -40 - 260 * hash(i * 1.7), sp = loopFracMs(0.05 + 0.07 * hash(i * 3.3)), yy = 190 - 260 * (((hash(i * 9.1) + t * sp) % 1 + 1) % 1), x = (hash(i * 5.7) - 0.5) * 420 + 7 * Math.sin(t * loopW(0.8) + i), p = fpP(V, [x, yy, z]); circle(ctx, p[0], p[1], 1.6 * p[2], rgba('#FFFFFF', 0.9)); } });
}
function loopFracMs(v) { return Math.max(1, Math.round(v * TLd.duration)) / TLd.duration; }

// ---------------------------------------------------------------- the window itself
// from the yard: the white frame, a snowy sill, a string of lamps; from inside: the frame, curtains, the wooden sill
const MS_BULB = ['#FFD447', '#FF5A6E', '#4DFFB4', '#7FE9FF', '#FF9A3C'];
function msFrameF(V, t, o = {}) {
  screenSpace();
  const q = (x, y, z = 0) => msXY(V, [x, y, z]), k = V.gk, fw = 7;
  const box = (x0, y0, x1, y1, z, col) => { const a = q(x0, y1, z), b = q(x1, y0, z); ctx.beginPath(); ctx.rect(Math.min(a[0], b[0]), a[1], Math.abs(b[0] - a[0]), b[1] - a[1]); ctx.fillStyle = col; ctx.fill(); };
  // the wall of the house (night-blue boards), round the opening
  const F = MS, wall = '#27328E', board = 'rgba(120,140,255,0.16)';
  box(F.x1 + fw, -140, F.x1 + 260, 320, -1, wall); box(F.x0 - 260, -140, F.x0 - fw, 320, -1, wall); box(F.x0 - fw - 1, F.y1 + fw, F.x1 + fw + 1, 320, -1, wall); box(F.x0 - fw - 1, -140, F.x1 + fw + 1, -fw, -1, wall);
  paint(() => { for (let y = -138; y < 320; y += 13) { for (const [a, b] of [[F.x1 + fw, F.x1 + 260], [F.x0 - 260, F.x0 - fw]]) { const p = q(a, y, -1), r = q(b, y, -1); line(ctx, p[0], p[1], r[0], r[1], 0.8 * k, board); } if (y > F.y1 + fw || y < -fw) { const p = q(F.x0 - fw, y, -1), r = q(F.x1 + fw, y, -1); line(ctx, p[0], p[1], r[0], r[1], 0.8 * k, board); } } });
  // the frame
  box(F.x1, -fw, F.x1 + fw, F.y1 + fw, -2, MSC.frame); box(F.x0 - fw, -fw, F.x0, F.y1 + fw, -2, MSC.frame); box(F.x0, F.y1, F.x1, F.y1 + fw, -2, MSC.frame);
  // the sill, deep in snow
  const a = q(F.x1 + fw + 5, 0, -10), b = q(F.x0 - fw - 5, 0, -10), kk = fpP(V, [0, 0, -10])[2];
  ctx.beginPath(); ctx.moveTo(a[0], a[1] + 9 * kk); ctx.lineTo(a[0], a[1]); const n = 9; for (let i = 0; i <= n; i++) { const x = lerp(a[0], b[0], i / n), y = a[1] - (2.2 + 2.6 * hash(i * 2.3 + 4)) * kk; if (i === 0) ctx.lineTo(x, y); else { const xm = lerp(a[0], b[0], (i - 0.5) / n); ctx.quadraticCurveTo(xm, y - 1.6 * kk, x, y); } } ctx.lineTo(b[0], b[1] + 9 * kk); ctx.closePath(); ctx.fillStyle = MSC.snow; ctx.fill();
  box(F.x1 + fw + 5, -16, F.x0 - fw - 5, -8, -10, MSC.frameSh);
  { const l = q(F.x1 + fw + 3, F.y1 + fw, -6), r = q(F.x0 - fw - 3, F.y1 + fw, -6), kk2 = fpP(V, [0, F.y1, -6])[2];
    if (l[1] > -40) {
      ctx.beginPath(); ctx.moveTo(l[0], l[1] + 5.5 * kk2); for (let i = 0; i <= 11; i++) { const x = lerp(l[0], r[0], i / 11), y = l[1] - (4.5 + 3.4 * hash(i * 1.9 + 7)) * kk2; ctx.quadraticCurveTo(lerp(l[0], r[0], (i - 0.5) / 11), y - 1.5 * kk2, x, y); } ctx.lineTo(r[0], r[1] + 5.5 * kk2); ctx.closePath(); ctx.fillStyle = MSC.snow; ctx.fill();
    } }
  { const g0 = fpP(V, [0, -44, -30]); if (g0[1] < H + 60) { ctx.beginPath(); ctx.moveTo(-60, H + 60); ctx.lineTo(-60, g0[1]); for (let i = 0; i <= 12; i++) { const x = -60 + i * 100, y = g0[1] + 34 * Math.sin(i * 0.9 + V.C[0] * 0.05) - 16; ctx.lineTo(x, y); } ctx.lineTo(W + 60, H + 60); ctx.closePath(); ctx.fillStyle = MSC.snow; ctx.fill(); } }
  { const l = q(F.x1, F.y1 + 0.4, -3), r = q(F.x0, F.y1 + 0.4, -3), n2 = 26; if (l[1] > -120) paint(() => { for (let i = 0; i < n2; i++) { const x = lerp(l[0], r[0], (i + 0.3 + 0.4 * hash(i * 2.9)) / n2), hh = (2.5 + 8.5 * hash(i * 4.3) * hash(i * 1.3)) * k, ww = (0.55 + 0.5 * hash(i * 6.1)) * k; ctx.beginPath(); ctx.moveTo(x - ww, l[1]); ctx.lineTo(x + ww, l[1]); ctx.quadraticCurveTo(x + ww * 0.3, l[1] + hh * 0.5, x, l[1] + hh); ctx.quadraticCurveTo(x - ww * 0.3, l[1] + hh * 0.5, x - ww, l[1]); ctx.closePath(); ctx.fillStyle = 'rgba(226,241,255,0.80)'; ctx.fill(); line(ctx, x - ww * 0.35, l[1] + 2, x - ww * 0.12, l[1] + hh * 0.62, 0.22 * k, 'rgba(255,255,255,0.95)'); } }); }
  if (o.lamps !== 0) msLamps(V, t, -3);
}
function msLamps(V, t, z) {                              // a string of coloured lamps along the top of the window
  const P = []; for (let i = 0; i <= 40; i++) { const u = i / 40, s = (u * 4) % 1; P.push([lerp(MS.x0 - 4, MS.x1 + 4, u), MS.y1 + 5 - 7.5 * 4 * s * (1 - s) * 0.9, z]); }
  const Q = P.map((p) => msXY(V, p)), k = V.gk;
  if (Q.every((p) => p[1] < -60)) return;
  paint(() => poly(ctx, Q, 0.7 * k, '#141B52'));
  for (let i = 2; i < 40; i += 3) { const p = Q[i], col = MS_BULB[(i / 3 | 0) % 5], tw = 0.7 + 0.3 * Math.sin(t * loopW(1.6 + (i % 4) * 0.4) + i); ellipse(ctx, p[0], p[1] + 2.0 * k, 1.35 * k, 2.0 * k, col); paint(() => ellipse(ctx, p[0] - 0.4 * k, p[1] + 1.5 * k, 0.4 * k, 0.8 * k, 'rgba(255,255,255,0.85)')); softDot(gctx, p[0], p[1] + 2 * k, 7 * k, col, 0.62 * tw); }
}
function msFrameB(V, t, o = {}) {
  screenSpace();
  const q = (x, y, z = 0) => msXY(V, [x, y, z]), k = V.gk, fw = 6, F = MS;
  const box = (x0, y0, x1, y1, z, col) => { const a = q(x0, y1, z), b = q(x1, y0, z); ctx.beginPath(); ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.fillStyle = col; ctx.fill(); };
  const wall = '#C8453E';
  box(F.x1 + fw, -200, F.x1 + 260, 320, 1, wall); box(F.x0 - 260, -200, F.x0 - fw, 320, 1, wall); box(F.x0 - fw - 1, F.y1 + fw, F.x1 + fw + 1, 320, 1, wall); box(F.x0 - fw - 1, -200, F.x1 + fw + 1, -4, 1, wall);
  paint(() => { for (let x = -300; x < 300; x += 14) { const a = q(x, 320, 1), b = q(x, -200, 1); if (x > F.x0 - fw && x < F.x1 + fw) { const m = q(x, F.y1 + fw, 1), n = q(x, -4, 1); line(ctx, a[0], a[1], m[0], m[1], 4.5 * k, 'rgba(255,190,110,0.13)'); line(ctx, n[0], n[1], b[0], b[1], 4.5 * k, 'rgba(255,190,110,0.13)'); } else line(ctx, a[0], a[1], b[0], b[1], 4.5 * k, 'rgba(255,190,110,0.13)'); } });
  box(F.x1, -2, F.x1 + fw, F.y1 + fw, 2, MSC.frame); box(F.x0 - fw, -2, F.x0, F.y1 + fw, 2, MSC.frame); box(F.x0, F.y1, F.x1, F.y1 + fw, 2, MSC.frame);
  // curtains, tied back
  for (const s of [-1, 1]) {
    const X = s < 0 ? F.x0 : F.x1, sh = (o.sway || 0) * 3 * Math.sin(t * 9 + s), p = (dx, y) => q(X + s * dx + sh * (y < 60 ? 1 : 0.4), y, 6);
    const A = p(16, 132), B = p(-13, 132), C2 = p(-9, 78), D = p(9, 50), E2 = p(-2, 22), F2 = p(-4, -14), G2 = p(18, -14);
    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.quadraticCurveTo(C2[0], C2[1], D[0], D[1]); ctx.quadraticCurveTo(E2[0], E2[1], F2[0], F2[1]); ctx.lineTo(G2[0], G2[1]); ctx.closePath(); ctx.fillStyle = '#6A2BB0'; ctx.fill();
    paint(() => { for (let i = 0; i < 4; i++) { const a = p(12 - i * 6.5, 132), m = p(11 - i * 3.4, 80), b = p(11, 50), e = p(14 - i * 5, -12); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.quadraticCurveTo(lerp(b[0], e[0], 0.4), lerp(b[1], e[1], 0.5), e[0], e[1]); ctx.lineWidth = 1.3 * k; ctx.strokeStyle = 'rgba(30,5,80,0.35)'; ctx.stroke(); } });
    const T = p(9, 50); ellipse(ctx, T[0], T[1], 6.5 * k, 3 * k, MSC.gold);
  }
  { const a = q(F.x0 - 34, 134, 8), b = q(F.x1 + 34, 134, 8); line(ctx, a[0], a[1], b[0], b[1], 3.4 * k, MSC.gold); circle(ctx, a[0], a[1], 3.4 * k, MSC.gold); circle(ctx, b[0], b[1], 3.4 * k, MSC.gold); }
  if (o.lamps !== 0) msLamps(V, t, 3);
  // the wooden sill
  const a = q(F.x0 - fw - 6, 0, 0), b = q(F.x1 + fw + 6, 0, 0), a2 = q(F.x0 - fw - 9, 0, 15), b2 = q(F.x1 + fw + 9, 0, 15), kk = fpP(V, [0, 0, 15])[2];
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b2[0], b2[1]); ctx.lineTo(a2[0], a2[1]); ctx.closePath(); ctx.fillStyle = MSC.wood; ctx.fill();
  ctx.beginPath(); ctx.rect(a2[0], a2[1], b2[0] - a2[0], 5 * kk); ctx.fillStyle = MSC.woodSh; ctx.fill();
}
